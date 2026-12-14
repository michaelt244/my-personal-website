"use client";

import { type KeyboardEvent, memo, useEffect, useMemo, useRef, useState } from "react";
import type { Entry } from "@/lib/guestbook";
import { iso } from "@/lib/iso";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import { FIGURE_TOP, Minifig } from "./Minifig";
import { BackdropLayer, StreetLayer } from "./railway";
import { Ground, type Sprite, sceneryRight, sceneryTop, scenerySprites } from "./scenery";
import { assignSpots, type World } from "./world";

/** Figures stand a size up from the yard's, so a face and a message are easy to make out. */
const SCALE = 1.45;

/** A small, steady offset per id, so the grid looks like people standing around, not a parade. */
const jitter = (id: number, salt: number) => (((Math.sin(id * 12.9898 + salt * 78.233) * 43758.5453) % 1) - 0.5) * 0.3;

export type Status = "loading" | "ready" | "down";

/**
 * A park with everyone's figures standing in it. Hover, tap or arrow through the figures to
 * read their messages. Used for the park on the page and for the world you can explore.
 */
export const Scene = memo(function Scene({
  world,
  entries,
  status,
  mine,
  added,
  greeting,
  label,
  max = Infinity,
}: {
  world: World;
  entries: Entry[];
  status: Status;
  mine: Set<number>;
  /** The figure just posted here, which drops in. */
  added: number | null;
  /** A figure whose message shows without being pointed at. */
  greeting: number | null;
  label: string;
  /** At most this many figures, the newest, however many spots the world has. */
  max?: number;
}) {
  const [active, setActive] = useState<number | null>(null);
  const [focusId, setFocusId] = useState<number | null>(null);
  // Whether a figure holds keyboard focus right now: its bubble stays up and the key hint shows.
  const [focused, setFocused] = useState(false);
  const reduce = usePrefersReducedMotion();
  const refs = useRef(new Map<number, SVGGElement>());
  const capacity = Math.min(world.spots.length, max);

  const view = useMemo(() => {
    const left = iso([0, world.D]).x - 24;
    const right = sceneryRight(world) + 24;
    // Tall enough for the highest tree or hill, and for a figure standing on the farthest spot.
    const top = Math.min(sceneryTop(world), ...world.spots.map((s) => iso([s.x, s.y]).y + FIGURE_TOP * SCALE)) - 16;
    const bottom = iso([world.W, world.D]).y + 26;
    return { x: left, y: top, w: right - left, h: bottom - top };
  }, [world]);

  // Spots are worked out again only when the list changes, from where everyone already stands.
  const [layout, setLayout] = useState({ entries: [] as Entry[], spots: new Map<number, number>() });
  if (layout.entries !== entries) setLayout({ entries, spots: assignSpots(layout.spots, entries, capacity) });
  const placed = useMemo(
    () =>
      layout.entries.slice(0, capacity).map((entry) => {
        const spot = world.spots[layout.spots.get(entry.id) ?? 0];
        return { entry, x: spot.x + jitter(entry.id, 1), y: spot.y + jitter(entry.id, 2) };
      }),
    [layout, world, capacity],
  );
  const scenery = useMemo(() => scenerySprites(world), [world]);
  // Where each figure stands on screen, and the order they read in: top to bottom, left to right.
  const screen = useMemo(() => new Map(placed.map((p) => [p.entry.id, iso([p.x, p.y])])), [placed]);
  const order = useMemo(
    () =>
      placed
        .map((p) => p.entry.id)
        .sort((a, b) => {
          const pa = screen.get(a)!;
          const pb = screen.get(b)!;
          return Math.abs(pa.y - pb.y) > 20 ? pa.y - pb.y : pa.x - pb.x;
        }),
    [placed, screen],
  );
  const tabStop = focusId !== null && order.includes(focusId) ? focusId : order[0];

  // A new figure drops in.
  useEffect(() => {
    const g = added === null ? undefined : refs.current.get(added);
    if (g && !reduce) {
      g.animate(
        [
          { transform: "translateY(-90px)", opacity: 0 },
          { transform: "translateY(0)", opacity: 1, offset: 0.6 },
          { transform: "translateY(-10px)", offset: 0.8 },
          { transform: "translateY(0)" },
        ],
        { duration: 700, easing: "ease-in" },
      );
    }
  }, [added, reduce]);

  /** Arrow keys move to the nearest figure that way on screen; Home and End to the first and last. */
  function onKey(e: KeyboardEvent<SVGGElement>, id: number) {
    const ways: Record<string, [number, number]> = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] };
    let to: number | undefined;
    if (e.key === "Escape") {
      e.currentTarget.blur();
      return;
    }
    if (e.key === "Home") to = order[0];
    else if (e.key === "End") to = order[order.length - 1];
    else if (ways[e.key]) {
      const [wx, wy] = ways[e.key];
      const from = screen.get(id)!;
      let best = Infinity;
      for (const [other, p] of screen) {
        const dx = p.x - from.x;
        const dy = p.y - from.y;
        const along = dx * wx + dy * wy;
        if (other === id || along <= 4) continue;
        // Straight ahead beats off to the side.
        const score = along + 2 * Math.abs(dx * wy - dy * wx);
        if (score < best) {
          best = score;
          to = other;
        }
      }
      // Nothing further that way: stay put, but still keep the page from scrolling.
      to ??= id;
    } else return;
    e.preventDefault();
    if (to !== undefined) refs.current.get(to)?.focus();
  }

  const shownId = active ?? (focused ? focusId : null) ?? greeting;
  const shown = placed.find((p) => p.entry.id === shownId);
  const bubbleAt = shown && iso([shown.x, shown.y]);
  // Near the top edge the bubble would be cut off above the figure, so it hangs below the feet.
  const headTop = bubbleAt ? (bubbleAt.y + FIGURE_TOP * SCALE - view.y) / view.h : 0;
  const below = headTop < 0.18;

  const figures: Sprite[] = placed.map(({ entry, x, y }) => {
    const at = iso([x, y]);
    const on = shownId === entry.id;
    // Whoever stands in front of the figure being looked at fades, so it is never hidden.
    const inFront = shown !== undefined && !on && x + y > shown.x + shown.y && Math.abs(x - y - (shown.x - shown.y)) < 1.8;
    return {
      key: `figure${entry.id}`,
      depth: x + y,
      node: (
        <g
          key={`figure${entry.id}`}
          ref={(g) => {
            if (g) refs.current.set(entry.id, g);
            else refs.current.delete(entry.id);
          }}
          role="listitem"
          aria-label={`${entry.name}${mine.has(entry.id) ? " (you)" : ""} says: ${entry.message}`}
          tabIndex={entry.id === tabStop ? 0 : -1}
          className={`cursor-pointer outline-none transition-opacity duration-200 ${inFront ? "opacity-30" : ""}`}
          onPointerEnter={(e) => e.pointerType === "mouse" && setActive(entry.id)}
          onPointerLeave={(e) => e.pointerType === "mouse" && setActive((a) => (a === entry.id ? null : a))}
          // A click selects the figure and hands it focus, which some browsers skip for SVG.
          onClick={(e) => {
            e.currentTarget.focus();
            setActive(entry.id);
          }}
          onFocus={() => {
            setFocusId(entry.id);
            setFocused(true);
            setActive(entry.id);
          }}
          onBlur={() => {
            setFocused(false);
            setActive((a) => (a === entry.id ? null : a));
          }}
          onKeyDown={(e) => onKey(e, entry.id)}
        >
          <g transform={`translate(${at.x} ${at.y})`}>
            {on && (
              <ellipse cx={0} cy={1} rx={26 * SCALE} ry={15 * SCALE} fill="none" stroke="var(--signal-ink)" strokeWidth={1.5} strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
            )}
            <g className={`transition-transform duration-200 motion-reduce:transition-none ${on ? "-translate-y-2" : ""}`}>
              <g transform={`scale(${SCALE})`}>
                <Minifig figure={entry.figure} />
              </g>
            </g>
          </g>
        </g>
      ),
    };
  });
  // Scenery that would hide the figure being looked at fades too.
  const sprites = [...scenery, ...figures].sort((a, b) => a.depth - b.depth);

  return (
    <div className="relative">
      <svg viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} className="block h-auto w-full" role="list" aria-label={label}>
        <Ground world={world} />
        <BackdropLayer world={world} />
        {sprites.map((s) => (s.key.startsWith("figure") ? s.node : <g key={s.key} aria-hidden>{s.node}</g>))}
        <StreetLayer world={world} />
        {/* A marker over the selected figure, drawn above everything so nothing can hide it. */}
        {bubbleAt && (
          <path
            aria-hidden
            className="pointer-events-none"
            d={`M${bubbleAt.x - 5} ${bubbleAt.y + FIGURE_TOP * SCALE - 22} h10 l-5 7 z`}
            fill="var(--ink)"
            stroke="var(--edge)"
            strokeWidth={1.2}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        )}
      </svg>
      {focused && (
        <p
          aria-hidden
          className="pointer-events-none absolute bottom-2 left-2 rounded-[3px] border border-edge bg-ground/90 px-2 py-1 font-mono text-[11px] text-ink-2"
        >
          arrow keys walk to the next visitor · esc to step out
        </p>
      )}

      {status !== "ready" || placed.length === 0 ? (
        <p className="pointer-events-none absolute inset-x-0 top-[46%] text-center font-mono text-[13px] text-ink-2">
          <span className="rounded-[3px] bg-ground/85 px-2 py-1">
            {status === "loading" ? "Loading the park..." : status === "down" ? "The guestbook is taking a break. Try again in a bit." : "Nobody here yet. Be the first."}
          </span>
        </p>
      ) : null}

      {shown && bubbleAt && (
        <div
          aria-hidden
          className={`pointer-events-none absolute z-10 w-max max-w-[min(240px,70vw)] -translate-x-1/2 ${below ? "" : "-translate-y-full"} rounded-[3px] border border-ink bg-ground px-3 py-2 shadow-[3px_3px_0_var(--ink)]`}
          style={{
            left: `${Math.min(92, Math.max(8, ((bubbleAt.x - view.x) / view.w) * 100))}%`,
            top: below ? `calc(${((bubbleAt.y - view.y) / view.h) * 100}% + 10px)` : `calc(${headTop * 100}% - 26px)`,
          }}
        >
          <p className="font-mono text-[12px] font-semibold text-ink">
            {shown.entry.name}
            {mine.has(shown.entry.id) && <span className="ml-1.5 text-signal-ink">(you)</span>}
          </p>
          <p className="mt-0.5 text-[14px] leading-snug text-ink-2 [overflow-wrap:anywhere]">{shown.entry.message}</p>
        </div>
      )}
    </div>
  );
});
