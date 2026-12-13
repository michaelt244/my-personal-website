"use client";

import {
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import type { Entry } from "@/lib/guestbook";
import { iconButton, labelText } from "@/lib/styles";
import { Scene, type Status } from "./Scene";
import { OPEN_WORLD } from "./world";

/** How wide the world is drawn at full zoom, in CSS px. */
const WORLD_PX = 2600;
/** Zoom steps: from the whole world at a glance up to close enough to read faces. */
const ZOOMS = [0.35, 0.5, 0.7, 1];
const START_ZOOM = 2;

/**
 * The whole guestbook as a world to wander: a full-screen map with every visitor standing
 * somewhere among the woods, ponds and hills. Drag (or scroll) to look around.
 */
export function Explorer({
  open,
  onClose,
  entries,
  status,
  mine,
}: {
  open: boolean;
  onClose: () => void;
  entries: Entry[];
  status: Status;
  mine: Set<number>;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    x: number;
    y: number;
    left: number;
    top: number;
    moved: boolean;
  } | null>(null);
  const [level, setLevel] = useState(START_ZOOM);
  // Where the middle of the view was, as a fraction of the world, so zooming keeps it there.
  const focus = useRef<{ x: number; y: number } | null>(null);

  function zoomTo(next: number) {
    const v = viewport.current;
    const to = Math.min(ZOOMS.length - 1, Math.max(0, next));
    if (!v || to === level) return;
    focus.current = {
      x: (v.scrollLeft + v.clientWidth / 2) / v.scrollWidth,
      y: (v.scrollTop + v.clientHeight / 2) / v.scrollHeight,
    };
    setLevel(to);
  }

  // After the world is redrawn at the new size, scroll so the same spot is in the middle.
  useEffect(() => {
    const v = viewport.current;
    const f = focus.current;
    if (!v || !f) return;
    v.scrollLeft = f.x * v.scrollWidth - v.clientWidth / 2;
    v.scrollTop = f.y * v.scrollHeight - v.clientHeight / 2;
    focus.current = null;
  }, [level]);

  // Pinch on a trackpad (or Ctrl and the wheel) zooms instead of scrolling the page.
  useEffect(() => {
    const v = viewport.current;
    if (!open || !v) return;
    let pending = 0;
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      pending += e.deltaY;
      if (Math.abs(pending) < 40) return;
      zoomTo(level + (pending > 0 ? -1 : 1));
      pending = 0;
    };
    v.addEventListener("wheel", wheel, { passive: false });
    return () => v.removeEventListener("wheel", wheel);
  });

  function keys(e: KeyboardEvent) {
    if (e.key === "-" || e.key === "_") zoomTo(level - 1);
    else if (e.key === "=" || e.key === "+") zoomTo(level + 1);
    else return;
    e.preventDefault();
  }

  // Opens and closes with `open`, starting over the middle of the world where the newest stand.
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
    drag.current = {
      x: e.clientX,
      y: e.clientY,
      left: v.scrollLeft,
      top: v.scrollTop,
      moved: false,
    };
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
            <h3
              id="explorer-title"
              className="text-xl font-semibold leading-tight"
            >
              Guestbook world
            </h3>
            <p className={`${labelText} mt-1 text-ink-2`}>
              {entries.length} {entries.length === 1 ? "visitor" : "visitors"} ·
              drag to look around, pinch or − + to zoom
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => zoomTo(level - 1)}
              disabled={level === 0}
              className={`${iconButton} disabled:opacity-40`}
              aria-label="Zoom out"
            >
              <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
                <path
                  d="M3.5 8h9"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  strokeLinecap="square"
                />
              </svg>
            </button>
            <span
              className="w-12 text-center font-mono text-[12px] tabular-nums text-ink-2"
              aria-live="polite"
            >
              {Math.round(ZOOMS[level] * 100)}%
            </span>
            <button
              type="button"
              onClick={() => zoomTo(level + 1)}
              disabled={level === ZOOMS.length - 1}
              className={`${iconButton} disabled:opacity-40`}
              aria-label="Zoom in"
            >
              <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
                <path
                  d="M3.5 8h9M8 3.5v9"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  strokeLinecap="square"
                />
              </svg>
            </button>
            <button
              type="button"
              onClick={onClose}
              className={`${iconButton} ml-2`}
              aria-label="Close the world"
            >
              <svg viewBox="0 0 16 16" className="size-4" aria-hidden>
                <path
                  d="M3.5 3.5l9 9M12.5 3.5l-9 9"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  strokeLinecap="square"
                />
              </svg>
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
          <div className="m-auto shrink-0 p-10" style={{ width: WORLD_PX * ZOOMS[level] }}>
            {open && (
              <Scene
                world={OPEN_WORLD}
                entries={entries}
                status={status}
                mine={mine}
                added={null}
                greeting={null}
                label="Everyone in the guestbook world"
              />
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}
