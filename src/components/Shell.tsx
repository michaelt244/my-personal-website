"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { HAS_RESUME } from "@/lib/resume";
import { complete, run, showsOutput, SLASH, type Line, type Result, type Tone } from "@/lib/shell";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import { eventFor } from "@/lib/visits";
import { currently, profile } from "@/data/portfolio";
import { kickBall } from "./kick";
import { Prompt, TERM, useTerminal } from "./Terminal";
import { trackEvent } from "./VisitTracker";

/** The oldest output scrolls away after this many commands, like a terminal's scrollback. */
const SCROLLBACK = 20;
/** Commands a tap away on phones, where typing in a fake shell is a chore. */
const TAPS = ["/help", "/projects", "/experience", "/contact", "fish"];

const TONES: Record<Tone, string> = { dim: TERM.dim, accent: TERM.prompt, error: "#F2958A", bright: TERM.text };

type Entry = { id: number; command: string; result: Result };

/** A fish crosses the line once, then the line keeps the joke. */
function Swim() {
  const fish = useRef<HTMLSpanElement>(null);
  const reduce = usePrefersReducedMotion();
  useEffect(() => {
    const el = fish.current;
    if (!el || reduce) return;
    const travel = el.parentElement?.clientWidth ?? 400;
    const swim = el.animate(
      [
        { transform: "translate(-5rem, 0)" },
        { transform: `translate(${travel * 0.33}px, -3px)` },
        { transform: `translate(${travel * 0.66}px, 2px)` },
        { transform: `translate(${travel}px, 0)` },
      ],
      { duration: 2800, easing: "linear", fill: "forwards" },
    );
    return () => swim.cancel();
  }, [reduce]);
  return (
    <>
      <div className="relative h-6 overflow-hidden">
        <span ref={fish} aria-hidden className="absolute left-0 top-0 whitespace-pre" style={{ color: TERM.prompt }}>
          {"><(((°>"}
        </span>
      </div>
      <p style={{ color: TERM.dim }}>the one that got away.</p>
    </>
  );
}

/** Michael's mark, the `><>` fish, as pixel art: # is a filled pixel, o the eye. */
const FISH = [
  "......####...",
  "#...#######..",
  "##.######o##.",
  ".###########.",
  "##.#########.",
  "#...#######..",
  "......####...",
];

function PixelFish() {
  const px = 5;
  return (
    <svg aria-hidden viewBox={`0 0 ${FISH[0].length * px} ${FISH.length * px}`} className="h-9 w-auto [shape-rendering:crispEdges]">
      {FISH.flatMap((row, y) =>
        [...row].map((cell, x) =>
          cell === "." ? null : <rect key={`${x},${y}`} x={x * px} y={y * px} width={px} height={px} fill={cell === "o" ? TERM.bg : TERM.prompt} />,
        ),
      )}
    </svg>
  );
}

/** A blocky pixel font, just the letters the banner needs: # is a filled pixel. */
const LETTERS: Record<string, string[]> = {
  M: ["#...#", "##.##", "#.#.#", "#...#", "#...#"],
  I: ["###", ".#.", ".#.", ".#.", "###"],
  C: [".####", "#....", "#....", "#....", ".####"],
  H: ["#...#", "#...#", "#####", "#...#", "#...#"],
  A: [".###.", "#...#", "#####", "#...#", "#...#"],
  E: ["#####", "#....", "####.", "#....", "#####"],
  L: ["#....", "#....", "#....", "#....", "#####"],
  O: [".###.", "#...#", "#...#", "#...#", ".###."],
  D: ["####.", "#...#", "#...#", "#...#", "####."],
};

/** "MICHAEL CODE" in big pixel letters, each block casting a darker block down and right. */
function Banner() {
  const cell = 10;
  const shadow = 3;
  const words = ["MICHAEL", "CODE"];
  const rows = words.map((word) => {
    let x = 0;
    return [...word].map((ch) => {
      const at = x;
      x += LETTERS[ch][0].length + 1;
      return { ch, at };
    });
  });
  const width = Math.max(...rows.map((r) => r.at(-1)!.at + LETTERS[r.at(-1)!.ch][0].length)) * cell + shadow;
  const height = (words.length * 6 - 1) * cell + shadow;
  const pixels = rows.flatMap((row, line) =>
    row.flatMap(({ ch, at }) =>
      LETTERS[ch].flatMap((bits, y) => [...bits].map((b, x) => (b === "#" ? { x: (at + x) * cell, y: (line * 6 + y) * cell } : null)).filter((p) => p !== null)),
    ),
  );
  return (
    <svg role="img" aria-label="Michael Code" viewBox={`0 0 ${width} ${height}`} className="mb-5 block h-auto w-full max-w-[340px] [shape-rendering:crispEdges]">
      {pixels.map((p) => (
        <rect key={`s${p.x},${p.y}`} x={p.x + shadow} y={p.y + shadow} width={cell} height={cell} fill="#2C6E66" />
      ))}
      {pixels.map((p) => (
        <rect key={`${p.x},${p.y}`} x={p.x} y={p.y} width={cell} height={cell} fill={TERM.prompt} />
      ))}
    </svg>
  );
}

/**
 * Heads the shell once the intro is cleared away, laid out like a CLI's welcome screen: the
 * name set into the border, a greeting and mark on the left, tips and what's current on the right.
 */
function Welcome() {
  const heading = "text-[#5CC8B8]";
  return (
    <>
      <Banner />
      <div className="relative mb-6 mt-2 rounded-[6px] border font-mono text-[13px] leading-relaxed" style={{ borderColor: `${TERM.prompt}99` }}>
        <span className="absolute -top-[0.7em] left-4 px-2 font-semibold" style={{ background: TERM.bg, color: TERM.prompt }}>
          Michael Code
        </span>
        <div className="grid sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div className="flex flex-col items-center gap-3 px-5 pb-4 pt-6 text-center">
            <p className="font-semibold">Welcome to Michael Code!</p>
            <PixelFish />
            <div style={{ color: TERM.dim }}>
              <p>{profile.status}</p>
              <p>~/michaelt244</p>
            </div>
          </div>
          <div className="border-t px-5 py-4 sm:border-l sm:border-t-0" style={{ borderColor: `${TERM.prompt}55` }}>
            <p className={heading}>Tips for getting started</p>
            <p>Run /help to look around, or whoami for the intro</p>
            <p style={{ color: TERM.dim }}>tab completes · ↑ goes back through history</p>
            <div className="my-3 border-t" style={{ borderColor: `${TERM.prompt}55` }} />
            <p className={heading}>Right now</p>
            <p>
              {currently.role} at {currently.company}
            </p>
            <p style={{ color: TERM.dim }}>{currently.focus}</p>
          </div>
        </div>
      </div>
    </>
  );
}

/**
 * The about window, secretly a working shell. It opens as the intro (`bio`, `mail`, `photo`)
 * with a blinking cursor under it; the first command that shows something (not a typo or a
 * failed command) clears the intro away and the whole window becomes the shell, until `whoami`
 * brings the intro back. In the shell, `/` opens
 * a menu of commands, Tab completes, and ↑ and ↓ walk the history. What each command says and
 * does lives in lib/shell; this renders it and carries out its effect on the page.
 */
export function Shell({ bio, mail, photo }: { bio: ReactNode; mail: ReactNode; photo: ReactNode }) {
  const terminal = useTerminal();
  const { resolvedTheme, setTheme } = useTheme();
  const reduce = usePrefersReducedMotion();
  const input = useRef<HTMLInputElement>(null);
  const past = useRef<string[]>([]);
  const back = useRef<number | null>(null);
  const nextId = useRef(0);
  const [mode, setMode] = useState<"intro" | "shell">("intro");
  const [entries, setEntries] = useState<Entry[]>([]);
  const [value, setValue] = useState("");
  const [pick, setPick] = useState(0);
  const [menuClosed, setMenuClosed] = useState(false);
  // A line brought back with ↑ keeps the arrows on history instead of opening the menu.
  const [recalled, setRecalled] = useState(false);

  // A reopened window starts over, as the intro.
  const reopened = terminal?.reopened ?? 0;
  const [seenReopen, setSeenReopen] = useState(reopened);
  if (reopened !== seenReopen) {
    setSeenReopen(reopened);
    setMode("intro");
    setEntries([]);
  }

  const options = value.startsWith("/") && !value.includes(" ") ? complete(value) : [];
  const menuOpen = options.length > 0 && !menuClosed && !recalled;
  const picked = Math.min(pick, options.length - 1);

  function edit(next: string) {
    setValue(next);
    setPick(0);
    setMenuClosed(false);
    setRecalled(false);
  }

  function submit(raw: string) {
    const command = raw.trim();
    // Enter on an empty prompt under the intro does nothing; in the shell it starts a new line.
    if (!command && mode === "intro") return;
    if (command) past.current = [...past.current, command].slice(-50);
    back.current = null;
    const result = run(raw, { history: past.current, dark: resolvedTheme === "dark", hasResume: HAS_RESUME });
    edit("");
    const effect = result.effect;

    if (effect?.kind === "clear" || effect?.kind === "whoami") {
      setMode(effect.kind === "clear" ? "shell" : "intro");
      setEntries([]);
      return;
    }
    if (mode === "intro" && !showsOutput(result)) {
      // A typo or failed command keeps the intro and photo, with just its message underneath.
      setEntries([{ id: nextId.current++, command: raw, result }]);
    } else {
      setMode("shell");
      setEntries((all) => [...all, { id: nextId.current++, command: raw, result }].slice(-SCROLLBACK));
    }

    switch (effect?.kind) {
      case "theme":
        setTheme(resolvedTheme === "dark" ? "light" : "dark");
        break;
      case "exit":
        if (terminal) window.setTimeout(terminal.close, effect.after);
        break;
      case "kick":
        if (!reduce && input.current) kickBall(input.current.getBoundingClientRect());
        break;
      case "open": {
        const event = eventFor(effect.url, window.location.origin);
        if (event) trackEvent(event);
        window.open(effect.url, "_blank", "noopener,noreferrer");
        break;
      }
      case "mail":
        trackEvent("email");
        window.location.assign(`mailto:${profile.email}?subject=${encodeURIComponent(effect.subject)}`);
        break;
      case "project":
        document.getElementById("projects")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
        window.dispatchEvent(new CustomEvent("portfolio:project", { detail: effect.id }));
        break;
      case "scroll":
        document.getElementById(effect.id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
        break;
    }
  }

  /** Tab: one match fills in; several fill in what they share, or get listed if nothing is shared. */
  function tab() {
    const matches = complete(value);
    if (matches.length === 0) return;
    if (matches.length === 1) return edit(matches[0]);
    let shared = matches[0];
    for (const m of matches) while (!m.startsWith(shared)) shared = shared.slice(0, -1);
    if (shared.length > value.trimStart().length) return edit(shared);
    setEntries((all) =>
      [...all, { id: nextId.current++, command: value, result: { lines: [[{ text: matches.map((m) => m.split(" ").pop()).join("  "), tone: "dim" as const }]] } }].slice(-SCROLLBACK),
    );
  }

  /** ↑ and ↓ walk back and forth through what was typed before. */
  function walk(step: -1 | 1) {
    const list = past.current;
    if (list.length === 0) return;
    const at = back.current === null ? (step === -1 ? list.length - 1 : null) : back.current + step;
    if (at === null || at >= list.length) {
      back.current = null;
      edit("");
      return;
    }
    back.current = Math.max(0, at);
    setValue(list[back.current]);
    setRecalled(true);
  }

  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (menuOpen) setPick((picked + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
      else walk(e.key === "ArrowDown" ? 1 : -1);
    } else if (e.key === "Tab" && (menuOpen || value.trim())) {
      // An empty prompt lets Tab move focus on as usual.
      e.preventDefault();
      if (menuOpen) edit(options[picked]);
      else tab();
    } else if (e.key === "Enter") {
      e.preventDefault();
      submit(menuOpen ? options[picked] : value);
    } else if (e.key === "Escape" && (menuOpen || value)) {
      e.preventDefault();
      if (menuOpen) setMenuClosed(true);
      else edit("");
    } else if (e.key === "l" && e.ctrlKey) {
      e.preventDefault();
      submit("clear");
    } else if (e.key === "c" && e.ctrlKey && !window.getSelection()?.toString()) {
      e.preventDefault();
      setEntries((all) => [...all, { id: nextId.current++, command: `${value}^C`, result: { lines: [] } }].slice(-SCROLLBACK));
      edit("");
    }
  }

  /** Clicking the shell's text puts the cursor in the prompt, unless it was a link or a selection. */
  function focusPrompt(e: React.MouseEvent) {
    const onControl = (e.target as HTMLElement).closest("a, button, input");
    if (onControl || window.getSelection()?.toString() || !window.matchMedia("(pointer: fine)").matches) return;
    input.current?.focus({ preventScroll: true });
  }

  const renderLine = (line: Line, i: number) => {
    // A line led by a padded name ("catch     ...") wraps under its text, not under the name.
    const lead = line.length > 1 && /\s{2,}$/.test(line[0].text) ? line[0].text.length : 0;
    return (
      <p
        key={i}
        className="min-h-[1lh] whitespace-pre-wrap [overflow-wrap:anywhere]"
        style={lead ? { paddingLeft: `${lead}ch`, textIndent: `-${lead}ch` } : undefined}
      >
        {line.map((s, k) => {
          const style = { color: TONES[s.tone ?? "bright"] };
          if (s.href) {
            const external = s.href.startsWith("http") || s.href.endsWith(".pdf");
            return (
              <a
                key={k}
                href={s.href}
                style={style}
                className="underline decoration-current/40 underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5CC8B8]"
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {s.text}
              </a>
            );
          }
          if (s.run) {
            const run = s.run;
            return (
              <button
                key={k}
                type="button"
                onClick={() => submit(run)}
                style={style}
                className="whitespace-pre hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5CC8B8]"
              >
                {s.text}
              </button>
            );
          }
          return (
            <span key={k} style={style}>
              {s.text}
            </span>
          );
        })}
      </p>
    );
  };

  const intro = mode === "intro";

  return (
    // One tree for both modes, so the prompt is never remounted and keeps focus across the switch.
    <div onClick={focusPrompt} className={intro ? "grid items-start gap-8 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-12" : ""}>
      <div>
        {intro ? (
          <>
            <Prompt>whoami</Prompt>
            {bio}
            {mail}
          </>
        ) : (
          <Welcome />
        )}
        <div role="log" aria-label="Shell output" className="space-y-3 font-mono text-[13.5px] leading-relaxed">
          {entries.map(({ id, command, result }) => (
            <div key={id}>
              <Prompt>{command}</Prompt>
              <div className="mt-1">
                {result.effect?.kind === "fish" && <Swim />}
                {result.lines.map(renderLine)}
              </div>
            </div>
          ))}
        </div>

        <div className="relative mt-3">
          <label className="flex items-center font-mono text-[14px]">
            <span aria-hidden className="shrink-0 whitespace-pre">
              <span style={{ color: TERM.prompt }}>michaelt244</span>
              <span style={{ color: TERM.dim }}> ~ $ </span>
            </span>
            <span className="relative flex min-w-0 flex-1">
              <input
                ref={input}
                value={value}
                onChange={(e) => edit(e.target.value)}
                onKeyDown={onKey}
                maxLength={120}
                role="combobox"
                // A label on the input itself, not hidden text, so copying the shell never picks it up.
                aria-label="Type a command, or slash for a list"
                aria-expanded={menuOpen}
                aria-controls="shell-menu"
                aria-autocomplete="list"
                aria-activedescendant={menuOpen ? `shell-option-${picked}` : undefined}
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="go"
                className="peer min-w-0 flex-1 bg-transparent text-[#E6EBF2] outline-none [caret-shape:block]"
                style={{ caretColor: TERM.prompt }}
              />
              {/* The only hint there is a shell here: an idle cursor, blinking until the prompt is used. */}
              {!value && (
                <span aria-hidden className="pointer-events-none absolute left-0 top-1/2 h-[1.15em] w-[0.6em] -translate-y-1/2 animate-blink peer-focus:hidden" style={{ background: TERM.prompt }} />
              )}
            </span>
          </label>
          {menuOpen && (
            <ul id="shell-menu" role="listbox" aria-label="Commands" className="mt-2 max-w-md font-mono text-[13px]">
              {options.map((name, i) => {
                const summary = SLASH.find((c) => c.name === name)?.summary;
                return (
                  <li
                    key={name}
                    id={`shell-option-${i}`}
                    role="option"
                    aria-selected={i === picked}
                    // Keep focus in the prompt while choosing with the mouse.
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => submit(name)}
                    onMouseEnter={() => setPick(i)}
                    className="flex cursor-pointer gap-4 py-px"
                    style={{ color: i === picked ? TERM.prompt : TERM.text }}
                  >
                    {/* Like a real CLI menu: the chosen row is marked by colour and a pointer, not a filled bar. */}
                    <span aria-hidden className="-mr-2 w-3 shrink-0">
                      {i === picked ? "›" : ""}
                    </span>
                    <span className="w-28 shrink-0">{name}</span>
                    <span style={i === picked ? undefined : { color: TERM.dim }}>{summary}</span>
                  </li>
                );
              })}
            </ul>
          )}
          {!intro && (
            <div className="mt-3 hidden flex-wrap gap-2 pointer-coarse:flex">
              {TAPS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => submit(t)}
                  className="rounded-[4px] border px-2.5 py-1 font-mono text-[12.5px]"
                  style={{ borderColor: "#24314D", color: TERM.dim }}
                >
                  {t}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      {/* Pinned near the top, so the menu or output growing under the prompt never moves it. */}
      {intro && <div className="lg:pt-10">{photo}</div>}
    </div>
  );
}
