"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import { focusRing } from "@/lib/styles";
import type { Sample } from "./shatter";

/**
 * A terminal window: dark in both themes, the one place the page uses monospace for
 * more than code, because it is pretending to be a shell.
 */
export const TERM = {
  bg: "#0E1729",
  bar: "#16223A",
  text: "#E6EBF2",
  dim: "#9AA7B8",
  prompt: "#5CC8B8",
} as const;

/** The close animation: the right pin tears, the window swings on the left one, drops and breaks apart. */
const SWING_ANGLE = 10;
const FALL_ANGLE = 14;
const FALL_DROP = 160;
/** How long the page below takes to glide into place when a window closes or reopens. */
const SLIDE_MS = 320;
/** Ease out cubic, the same curve the debris uses to ride along. */
const EASE_OUT = "cubic-bezier(0.33, 1, 0.68, 1)";
/** How long the rebuilt cubes take to dissolve into the real window. */
const REVEAL_MS = 220;
/** A colour sample read on hover is reused for the click this long after. */
const SAMPLE_FRESH_MS = 5000;

type WindowState = "open" | "closing" | "closed" | "opening";

/** What a window offers what runs inside it: a way to close it, and how often it was reopened. */
type TerminalControls = { close: () => void; reopened: number };
const TerminalContext = createContext<TerminalControls | null>(null);

/** The window this is inside of, if any. */
export const useTerminal = () => useContext(TerminalContext);

/** A link in a closed window's note: page colours, since the note sits on the page. */
export const closedLink = `text-ink underline decoration-line underline-offset-4 hover:decoration-ink ${focusRing}`;

const reopenButton = `inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[2px] border border-ink bg-ground px-3 font-mono text-[13px] text-ink shadow-[2px_2px_0_var(--ink)] transition-[transform,box-shadow,background-color] duration-100 hover:bg-road active:translate-x-[2px] active:translate-y-[2px] active:shadow-none ${focusRing}`;

/** Everything after `el` on the page: its later siblings, and its ancestors' later siblings. */
function pageBelow(el: HTMLElement) {
  const below: HTMLElement[] = [];
  for (let node: HTMLElement | null = el; node && node !== document.body; node = node.parentElement) {
    for (let next = node.nextElementSibling; next; next = next.nextElementSibling) {
      if (next instanceof HTMLElement && next.tagName !== "CANVAS" && getComputedStyle(next).position !== "fixed") below.push(next);
    }
  }
  return below;
}

/**
 * Changes the layout once, then glides the page below `wrap` from where it was to where it
 * now is, with transforms only (FLIP), so nothing is laid out again while it moves.
 * Returns how the page below moved, for the debris to follow: `fromY` is the old bottom of
 * `wrap` on the page, `shift` the instant scroll correction, `jump` the glide.
 */
function slideBelow(wrap: HTMLElement, change: () => void) {
  const before = wrap.getBoundingClientRect().bottom;
  const scrollBefore = window.scrollY;
  flushSync(change);
  const jump = wrap.getBoundingClientRect().bottom - before;
  if (jump !== 0) {
    for (const el of pageBelow(wrap)) {
      // `translate` rather than `transform`, so transforms these elements already have are kept.
      el.animate([{ translate: `0 ${-jump}px` }, { translate: "0 0" }], { duration: SLIDE_MS, easing: EASE_OUT });
    }
  }
  return { fromY: before + scrollBefore, shift: window.scrollY - scrollBefore, jump };
}

/** True if `el` still has the size and page position it had when `sample` was read. */
function unmoved(el: HTMLElement, sample: Sample) {
  const r = el.getBoundingClientRect();
  return (
    Math.abs(r.left + window.scrollX - sample.pageLeft) < 1 &&
    Math.abs(r.top + window.scrollY - sample.pageTop) < 1 &&
    Math.abs(r.width - sample.rect.width) < 1 &&
    Math.abs(r.height - sample.rect.height) < 1
  );
}

/**
 * `title` is the path in the title bar; `name` is what people call the window ("about"),
 * used for labels and announcements. `closedNote` stays on the page after the window is
 * closed, for anything that must not disappear with it.
 */
export function Terminal({
  title,
  name,
  closedNote,
  children,
  className = "",
}: {
  title: string;
  name: string;
  closedNote?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const reopenRef = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);
  const skipping = useRef(false);
  const running = useRef<Animation | null>(null);
  const prepared = useRef<{ sample: Sample; at: number } | null>(null);
  const lastSample = useRef<Sample | null>(null);
  const [state, setState] = useState<WindowState>("open");
  const [announcement, setAnnouncement] = useState("");
  const [reopened, setReopened] = useState(0);
  const reduce = usePrefersReducedMotion();

  // Focus follows the swap: to reopen once the window is gone, to the window once it is back.
  useEffect(() => {
    if (!moveFocus.current) return;
    if (state === "closed") reopenRef.current?.focus();
    else if (state === "open") windowRef.current?.focus();
    else return;
    moveFocus.current = false;
  }, [state]);

  // While it is falling apart, Escape skips straight to the break.
  useEffect(() => {
    if (state !== "closing") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      skipping.current = true;
      running.current?.finish();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [state]);

  function skip() {
    skipping.current = true;
    running.current?.finish();
  }

  /** Runs one step of the close; once skipped, every step finishes the moment it starts. */
  function step(el: HTMLElement, keyframes: Keyframe[], options: KeyframeAnimationOptions) {
    const animation = el.animate(keyframes, { ...options, fill: "forwards" });
    running.current = animation;
    if (skipping.current) animation.finish();
    return animation.finished;
  }

  /**
   * Hovering or focusing the close button loads the animation code and reads the window's
   * colours while the page is idle, so a click has nothing heavy left to do.
   */
  function prepare() {
    void import("./shatter").then(({ sampleColors, warmUp }) => {
      const fresh = prepared.current && performance.now() - prepared.current.at < 1000;
      if (fresh) return;
      const whenIdle = window.requestIdleCallback ?? ((run: () => void) => window.setTimeout(run, 1));
      whenIdle(() => {
        warmUp();
        const el = windowRef.current;
        if (el && !el.hidden && el.getAnimations().length === 0) prepared.current = { sample: sampleColors(el), at: performance.now() };
      });
    });
  }

  async function close() {
    if (state === "closing") return skip();
    const el = windowRef.current;
    const wrap = wrapRef.current;
    if (!el || !wrap || state !== "open") return;
    moveFocus.current = true;
    const closedMessage = `The ${name} window is closed. Reopen it with the reopen button.`;
    if (reduce) {
      setState("closed");
      setAnnouncement(closedMessage);
      return;
    }
    skipping.current = false;
    setState("closing");
    const ready = prepared.current;
    prepared.current = null;
    const sample = ready && performance.now() - ready.at < SAMPLE_FRESH_MS && unmoved(el, ready.sample) ? ready.sample : null;
    Object.assign(el.style, { position: "relative", zIndex: "50", transformOrigin: "0 0" });
    // The swing runs on the compositor, so the setup below happens underneath it without a stutter.
    const swing = (async () => {
      // The right pin strains and tears out...
      await step(el, [{ transform: "rotate(0deg)" }, { transform: "rotate(0.8deg)" }, { transform: "rotate(0.3deg)" }], { duration: 200, easing: "ease-out" });
      // ...the window swings on the left pin like a poster...
      await step(
        el,
        [
          { transform: "rotate(0.3deg)" },
          { transform: `rotate(${SWING_ANGLE + 5}deg)`, offset: 0.4 },
          { transform: `rotate(${SWING_ANGLE - 2.5}deg)`, offset: 0.75 },
          { transform: `rotate(${SWING_ANGLE}deg)` },
        ],
        { duration: 550, easing: "ease-in-out" },
      );
      // ...the second pin goes and it drops...
      await step(el, [{ transform: `rotate(${SWING_ANGLE}deg)` }, { transform: `translateY(${FALL_DROP}px) rotate(${FALL_ANGLE}deg)` }], {
        duration: 240,
        easing: "cubic-bezier(0.55, 0, 1, 0.45)",
      });
    })();
    // Let the swing reach the compositor before doing anything heavy on this thread.
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const { prepareDebris, sampleColors } = await import("./shatter");
    // Read before the swing moved it: the sample keeps the window's upright page position.
    const colors = sample ?? sampleColors(el);
    lastSample.current = colors;
    const debris = prepareDebris(colors, { angle: FALL_ANGLE, drop: FALL_DROP, fallSpeed: 1200 });
    await swing;
    // ...and it breaks into blocks right where it was, while the page below glides up.
    const falling = debris?.start();
    el.getAnimations().forEach((a) => a.cancel());
    Object.assign(el.style, { position: "", zIndex: "", transformOrigin: "" });
    const moved = slideBelow(wrap, () => {
      setState("closed");
      setAnnouncement(closedMessage);
    });
    debris?.slide(moved.fromY, moved.shift, moved.jump, SLIDE_MS);
    await falling;
  }

  async function reopen() {
    const wrap = wrapRef.current;
    if (!wrap || state !== "closed") return;
    moveFocus.current = true;
    const reopenedMessage = `The ${name} window is open again.`;
    setReopened((n) => n + 1);
    if (reduce) {
      setState("open");
      setAnnouncement(reopenedMessage);
      return;
    }
    // Lay the window out, see-through, so the cubes know where to land and the browser paints it
    // now rather than when it appears; the page below glides down.
    slideBelow(wrap, () => setState("opening"));
    const el = windowRef.current;
    if (!el) return;
    const { assemble, sampleColors } = await import("./shatter");
    // The window looks as it did when it closed, so its colours are reused at its new place.
    const r = el.getBoundingClientRect();
    const last = lastSample.current;
    const sample =
      last && Math.abs(last.rect.width - r.width) < 1 && Math.abs(last.rect.height - r.height) < 1
        ? { ...last, rect: r, pageLeft: r.left + window.scrollX, pageTop: r.top + window.scrollY }
        : sampleColors(el);
    const remove = await assemble(sample);
    flushSync(() => {
      setState("open");
      setAnnouncement(reopenedMessage);
    });
    // The real window is now under the cubes: fading them out dissolves the mosaic into it.
    await remove(REVEAL_MS);
  }

  const busy = state === "closing" || state === "opening";

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      <p role="status" className="sr-only">
        {announcement}
      </p>
      {/* Hidden rather than unmounted, so a half written message or open tab survives. */}
      <div
        ref={windowRef}
        role="group"
        aria-label={`${name} window`}
        tabIndex={-1}
        hidden={state === "closed"}
        inert={state === "opening"}
        className={`relative overflow-hidden rounded-[8px] border border-[#24314D] shadow-[0_18px_40px_-18px_rgba(14,23,41,0.55)] ${focusRing} ${state === "opening" ? "opacity-0 [will-change:opacity]" : ""}`}
        style={{ background: TERM.bg, color: TERM.text }}
      >
        <div className="flex items-center gap-3 px-4 py-2.5" style={{ background: TERM.bar }}>
          <span className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={close}
              onPointerEnter={prepare}
              onFocus={prepare}
              aria-disabled={state !== "open"}
              aria-label={`Close the ${name} window`}
              title="Close (you can reopen it)"
              className={`group relative grid size-2.5 cursor-pointer place-items-center rounded-full bg-[#E8693F] before:absolute before:-inset-3 before:content-[''] ${focusRing}`}
            >
              <span aria-hidden className="text-[10px] font-bold leading-none text-[#3A0F03] opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                ×
              </span>
            </button>
            <span aria-hidden className="size-2.5 rounded-full bg-[#E8B13F]" />
            <span aria-hidden className="size-2.5 rounded-full bg-[#5CC8B8]" />
          </span>
          <span className="font-mono text-[12px]" style={{ color: TERM.dim }}>
            {title}
          </span>
        </div>
        <div className="px-5 py-5 sm:px-7 sm:py-6">
          <TerminalContext value={{ close, reopened }}>{children}</TerminalContext>
        </div>
      </div>
      {(state === "closed" || state === "opening") && (
        // While the window rebuilds, this stays (invisible, out of the flow) so focus has somewhere to be.
        <div
          className={`space-y-2 rounded-[8px] border border-dashed border-line px-4 py-3 font-mono text-[13px] text-ink-2 ${state === "opening" ? "pointer-events-none absolute inset-x-0 top-0 opacity-0" : ""}`}
        >
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>
              [Process completed] <span className="text-ink">{title}</span>
            </span>
            <button ref={reopenRef} type="button" onClick={reopen} aria-disabled={busy} aria-label={`Reopen the ${name} window`} className={reopenButton}>
              reopen <span aria-hidden>↺</span>
            </button>
          </div>
          {closedNote && <p>{closedNote}</p>}
        </div>
      )}
    </div>
  );
}

/** A `$ command` line. */
export function Prompt({ children }: { children: ReactNode }) {
  return (
    <p className="font-mono text-[14px]">
      <span style={{ color: TERM.prompt }}>michaelt244</span>
      <span style={{ color: TERM.dim }}> ~ $ </span>
      {children}
    </p>
  );
}
