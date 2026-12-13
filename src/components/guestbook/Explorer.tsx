"use client";

import { type KeyboardEvent, type MouseEvent, type PointerEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Entry } from "@/lib/guestbook";
import { iconButton, labelText } from "@/lib/styles";
import { Scene, type Status } from "./Scene";
import { OPEN_WORLD } from "./world";

/** How wide the world is drawn at 100%, in CSS px. */
const WORLD_PX = 2600;
/** Zoom runs smoothly between the whole world at a glance and close enough to read faces. */
const MIN_ZOOM = 0.3;
const MAX_ZOOM = 1.3;
const START_ZOOM = 0.7;
/** How much one press of a zoom button or key changes the zoom. */
const STEP = 1.25;

const clamp = (z: number) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, z));

/** Safari's trackpad pinch: not in the DOM typings, so described here. */
type GestureEvent = UIEvent & { scale: number; clientX: number; clientY: number };

/**
 * The whole guestbook as a world to wander: a full-screen map with every visitor standing
 * somewhere among the woods, ponds, mountains and offices. Drag or scroll to look around;
 * pinch, Ctrl and the wheel, the buttons or the - and + keys zoom.
 */
export function Explorer({ open, onClose, entries, status, mine }: { open: boolean; onClose: () => void; entries: Entry[]; status: Status; mine: Set<number> }) {
  const viewport = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; left: number; top: number; moved: boolean } | null>(null);
  const [zoom, setZoom] = useState(START_ZOOM);
  // The live zoom, for event handlers that outlive a render.
  const current = useRef(START_ZOOM);
  // The screen point that should stay put while zooming, and where it sat in the world (0 to 1).
  const anchor = useRef<{ x: number; y: number; u: number; v: number } | null>(null);

  /** Zoom by a factor around a point on screen (the middle of the view if none is given). */
  function zoomBy(factor: number, at?: { x: number; y: number }) {
    const v = viewport.current;
    const w = world.current;
    const next = clamp(current.current * factor);
    if (!v || !w || next === current.current) return;
    const box = v.getBoundingClientRect();
    const point = at ?? { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    const rect = w.getBoundingClientRect();
    anchor.current = { x: point.x, y: point.y, u: (point.x - rect.left) / rect.width, v: (point.y - rect.top) / rect.height };
    current.current = next;
    setZoom(next);
  }

  // Once the world is drawn at its new size, scroll so the anchored point is back under the pointer.
  useLayoutEffect(() => {
    const v = viewport.current;
    const w = world.current;
    const a = anchor.current;
    if (!v || !w || !a) return;
    const rect = w.getBoundingClientRect();
    v.scrollLeft += rect.left + a.u * rect.width - a.x;
    v.scrollTop += rect.top + a.v * rect.height - a.y;
    anchor.current = null;
  }, [zoom]);

  // Trackpad pinches arrive as Ctrl + wheel (Chrome, Firefox, Edge) or as gesture events
  // (Safari). Both zoom smoothly around the fingers, at most once a frame.
  useEffect(() => {
    const v = viewport.current;
    if (!open || !v) return;
    let factor = 1;
    let at = { x: 0, y: 0 };
    let frame = 0;
    const queue = (f: number, x: number, y: number) => {
      factor *= f;
      at = { x, y };
      if (!frame) {
        frame = requestAnimationFrame(() => {
          frame = 0;
          zoomBy(factor, at);
          factor = 1;
        });
      }
    };
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      // Pinch deltas are small and frequent; a mouse wheel with Ctrl sends big ones.
      queue(Math.exp(-Math.max(-50, Math.min(50, e.deltaY)) * 0.01), e.clientX, e.clientY);
    };
    let base = 1;
    const gestureStart = (e: Event) => {
      e.preventDefault();
      base = current.current;
    };
    const gestureChange = (e: Event) => {
      e.preventDefault();
      const g = e as GestureEvent;
      queue((base * g.scale) / (current.current * factor), g.clientX, g.clientY);
    };
    v.addEventListener("wheel", wheel, { passive: false });
    v.addEventListener("gesturestart", gestureStart);
    v.addEventListener("gesturechange", gestureChange);
    return () => {
      cancelAnimationFrame(frame);
      v.removeEventListener("wheel", wheel);
      v.removeEventListener("gesturestart", gestureStart);
      v.removeEventListener("gesturechange", gestureChange);
    };
    // zoomBy reads only refs, so the listeners never need replacing while the map is open.
  }, [open]);

  function keys(e: KeyboardEvent) {
    if (e.key === "-" || e.key === "_") zoomBy(1 / STEP);
    else if (e.key === "=" || e.key === "+") zoomBy(STEP);
    else return;
    e.preventDefault();
  }

  // Opens and closes with `open`, starting over the middle of the world.
  const sync = (el: HTMLDialogElement | null) => {
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      const v = viewport.current;
      if (v) {
        v.scrollLeft = (v.scrollWidth - v.clientWidth) / 2;
        v.scrollTop = (v.scrollHeight - v.clientHeight) / 2;
      }
    }
    if (!open && el.open) el.close();
  };

  // Mouse drag pans; touch and trackpads already scroll the viewport natively.
  function down(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const v = e.currentTarget;
    drag.current = { x: e.clientX, y: e.clientY, left: v.scrollLeft, top: v.scrollTop, moved: false };
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    if (!d.moved) e.currentTarget.setPointerCapture(e.pointerId);
    d.moved = true;
    e.currentTarget.scrollLeft = d.left - dx;
    e.currentTarget.scrollTop = d.top - dy;
  }
  function up(e: PointerEvent<HTMLDivElement>) {
    if (drag.current?.moved) e.currentTarget.releasePointerCapture(e.pointerId);
  }
  // A drag that ends over a figure shouldn't also count as clicking it.
  function click(e: MouseEvent) {
    if (drag.current?.moved) e.stopPropagation();
    drag.current = null;
  }

  const icon = (d: string) => (
    <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
      <path d={d} stroke="currentColor" strokeWidth={1.8} strokeLinecap="square" />
    </svg>
  );

  return (
    <dialog
      ref={sync}
      aria-labelledby="explorer-title"
      onClose={onClose}
      onKeyDown={keys}
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-ground p-0 text-ink backdrop:bg-ground"
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between gap-4 border-b border-ink px-5 py-3 sm:px-8">
          <div>
            <h3 id="explorer-title" className="text-xl font-semibold leading-tight">
              Guestbook world
            </h3>
            <p className={`${labelText} mt-1 text-ink-2`}>
              {entries.length} {entries.length === 1 ? "visitor" : "visitors"} · drag to look around, pinch to zoom
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => zoomBy(1 / STEP)} disabled={zoom <= MIN_ZOOM} className={`${iconButton} disabled:opacity-40`} aria-label="Zoom out">
              {icon("M3.5 8h9")}
            </button>
            <span className="w-12 text-center font-mono text-[12px] tabular-nums text-ink-2">{Math.round(zoom * 100)}%</span>
            <button type="button" onClick={() => zoomBy(STEP)} disabled={zoom >= MAX_ZOOM} className={`${iconButton} disabled:opacity-40`} aria-label="Zoom in">
              {icon("M3.5 8h9M8 3.5v9")}
            </button>
            <button type="button" onClick={onClose} className={`${iconButton} ml-2`} aria-label="Close the world">
              {icon("M3.5 3.5l9 9M12.5 3.5l-9 9")}
            </button>
          </div>
        </header>
        <div
          ref={viewport}
          className="flex min-h-0 flex-1 cursor-grab overflow-auto overscroll-contain active:cursor-grabbing"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onClickCapture={click}
        >
          <div className="m-auto shrink-0 p-10">
            <div ref={world} style={{ width: WORLD_PX * zoom }}>
              {open && <Scene world={OPEN_WORLD} entries={entries} status={status} mine={mine} added={null} greeting={null} label="Everyone in the guestbook world" />}
            </div>
          </div>
        </div>
      </div>
    </dialog>
  );
}
