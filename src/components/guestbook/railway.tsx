"use client";

import { type ReactNode, useEffect, useId, useRef } from "react";
import { boxFaces, iso, TILE, type Vec3 } from "@/lib/iso";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import { box, edge, face, stroke } from "./draw";
import { hill } from "./scenery";
import { type Backdrop, type Hill, RAIL_DEPTH, type World } from "./world";

/** The railway behind the park and the mountains beyond it, drawn before anything in the park. */

/** The middle of the track, and the rails either side of it. */
const TRACK = -0.95;
const GAUGE = 0.22;
/** Rails sit on a low bank of gravel; the train runs on the rails. */
const BANK = 0.1;
const RAIL_TOP = 0.14;

const gravel = { top: "var(--rock-top)", front: "var(--rock)", side: "var(--rock-side)" };
const concrete = { top: "var(--plate)", front: "var(--block-left)", side: "var(--block-right)" };

/** The train: three cars, tail at x = 0, nose at x = LENGTH. Length in world units. */
const CAR = 2.3;
const NOSE = 0.9;
const GAP = 0.08;
const LENGTH = CAR * 3 + NOSE + GAP * 2;
/** Its half width and height above the rails. */
const HALF = 0.34;
const HEIGHT = 0.82;

const BODY = "#f3f5f8";
const STRIPE = "#2c6e66";
const GLASS = "#1d2836";

/** One screen step per world unit along x: how the train's group moves as it runs. */
const STEP_X = Math.cos(Math.PI / 6) * TILE;
const STEP_Y = 0.5 * TILE;

/** A run takes this long, then the track is quiet until the next one. */
const RUN_MS = 4200;
const PERIOD_MS = 18000;

/** A car's body: white, a band of windows and a stripe along the side that faces the viewer. */
function car(key: string, x0: number, x1: number): ReactNode {
  const y0 = TRACK - HALF;
  const y1 = TRACK + HALF;
  const z0 = RAIL_TOP;
  const z1 = RAIL_TOP + HEIGHT;
  return (
    <g key={key}>
      {box(`${key}under`, [x0 + 0.15, x1 - 0.15], [y0 + 0.08, y1 - 0.08], [RAIL_TOP - 0.06, z0 + 0.08], "#3a3f47")}
      {box(`${key}body`, [x0, x1], [y0, y1], [z0 + 0.08, z1], BODY)}
      {face(`${key}windows`, [[x0 + 0.18, y1, z0 + 0.5], [x1 - 0.18, y1, z0 + 0.5], [x1 - 0.18, y1, z0 + 0.66], [x0 + 0.18, y1, z0 + 0.66]], GLASS, { stroke: "none" })}
      {face(`${key}stripe`, [[x0, y1, z0 + 0.3], [x1, y1, z0 + 0.3], [x1, y1, z0 + 0.38], [x0, y1, z0 + 0.38]], STRIPE, { stroke: "none" })}
    </g>
  );
}

/** The lead car's nose: the roof sweeps down to a low point, with a windscreen on the slope. */
function nose(key: string, x0: number): ReactNode {
  const y0 = TRACK - HALF;
  const y1 = TRACK + HALF;
  const base = RAIL_TOP + 0.08;
  const top = RAIL_TOP + HEIGHT;
  const tip = x0 + NOSE;
  const low = base + 0.22;
  const slope = (u: number) => top + (low - top) * u;
  const at = (u: number): number => x0 + NOSE * u;
  return (
    <g key={key} {...edge}>
      <polygon points={pts([[tip, y0, base], [tip, y1, base], [tip, y1, low], [tip, y0, low]])} fill="#c9d2de" />
      <polygon points={pts([[x0, y1, base], [tip, y1, base], [tip, y1, low], [x0, y1, top]])} fill={BODY} />
      <polygon points={pts([[x0, y0, top], [x0, y1, top], [tip, y1, low], [tip, y0, low]])} fill="#ffffff" />
      {face(`${key}screen`, [[at(0.12), y0 + 0.06, slope(0.12)], [at(0.12), y1 - 0.06, slope(0.12)], [at(0.42), y1 - 0.06, slope(0.42)], [at(0.42), y0 + 0.06, slope(0.42)]], GLASS, { stroke: "none" })}
      {face(`${key}stripe`, [[x0, y1, RAIL_TOP + 0.3], [tip - 0.05, y1, RAIL_TOP + 0.24], [tip - 0.05, y1, RAIL_TOP + 0.3], [x0, y1, RAIL_TOP + 0.38]], STRIPE, { stroke: "none" })}
    </g>
  );
}

const pts = (vs: Vec3[]) =>
  vs
    .map((v) => {
      const p = iso(v);
      return `${p.x},${p.y}`;
    })
    .join(" ");

function train(): ReactNode {
  return (
    <g>
      {car("car0", 0, CAR)}
      {car("car1", CAR + GAP, CAR * 2 + GAP)}
      {car("car2", CAR * 2 + GAP * 2, CAR * 3 + GAP * 2)}
      {nose("nose", CAR * 3 + GAP * 2)}
    </g>
  );
}

/**
 * The train comes out of the tunnel, crosses behind the park and runs into the far hill,
 * then the line is quiet for a while. With reduced motion it waits at the platform instead.
 */
function Train({ backdrop, W }: { backdrop: Backdrop; W: number }) {
  const ref = useRef<SVGGElement>(null);
  const reduce = usePrefersReducedMotion();
  // useId's colons aren't valid in a url(#...) reference.
  const clip = `rail${useId().replace(/:/g, "")}`;
  const parked = backdrop.platform.x + backdrop.platform.w / 2 - LENGTH / 2;

  useEffect(() => {
    const g = ref.current;
    if (!g || reduce) return;
    const at = (x: number) => `translate(${x * STEP_X}px, ${x * STEP_Y}px)`;
    const run = g.animate(
      [
        { transform: at(backdrop.tunnel - LENGTH - 0.2), offset: 0 },
        { transform: at(backdrop.tunnel - LENGTH - 0.2), offset: 1 - RUN_MS / PERIOD_MS },
        { transform: at(W + 0.2), offset: 1 },
      ],
      { duration: PERIOD_MS, iterations: Infinity, delay: -PERIOD_MS + RUN_MS + 2500 },
    );
    // Nobody sees the train while the park is scrolled away, so it waits until it is back.
    const seen = new IntersectionObserver(([e]) => (e.isIntersecting ? run.play() : run.pause()));
    seen.observe(g.ownerSVGElement ?? g);
    return () => {
      seen.disconnect();
      run.cancel();
    };
  }, [backdrop, W, reduce]);

  // Only the open stretch of track shows the train: between the tunnel and the edge of the land.
  const open = boxFaces(backdrop.tunnel, -RAIL_DEPTH, 0, W - backdrop.tunnel, RAIL_DEPTH, RAIL_TOP + HEIGHT + 0.2);
  return (
    <g clipPath={`url(#${clip})`}>
      <clipPath id={clip}>
        <polygon points={open.top} />
        <polygon points={open.left} />
        <polygon points={open.right} />
      </clipPath>
      <g ref={ref} style={reduce ? { transform: `translate(${parked * STEP_X}px, ${parked * STEP_Y}px)` } : undefined}>
        {train()}
      </g>
    </g>
  );
}

/** The track: a gravel bank, sleepers and two rails, the whole width of the park. */
function track(W: number): ReactNode {
  const sleepers: ReactNode[] = [];
  for (let x = 0.25; x < W; x += 0.45) {
    sleepers.push(face(`sleeper${x}`, [[x, TRACK - 0.36, BANK], [x + 0.18, TRACK - 0.36, BANK], [x + 0.18, TRACK + 0.36, BANK], [x, TRACK + 0.36, BANK]], "var(--trunk)", { stroke: "none" }));
  }
  return (
    <g>
      {box("bank", [0, W], [TRACK - 0.62, TRACK + 0.62], [0, BANK], "#000000", gravel)}
      {sleepers}
      {stroke("railFar", [[0, TRACK - GAUGE, RAIL_TOP], [W, TRACK - GAUGE, RAIL_TOP]], "#7d8794", 1.6)}
      {stroke("railNear", [[0, TRACK + GAUGE, RAIL_TOP], [W, TRACK + GAUGE, RAIL_TOP]], "#7d8794", 1.6)}
    </g>
  );
}

/** The tunnel the train comes out of: a rock face over the track with a dark arch in it. */
function portal(b: Backdrop): ReactNode {
  const x = b.tunnel;
  const arch: Vec3[] = [
    [x, TRACK + 0.5, 0],
    ...Array.from({ length: 9 }, (_, i): Vec3 => {
      const a = (i / 8) * Math.PI;
      return [x, TRACK + 0.5 * Math.cos(a), 0.78 + 0.32 * Math.sin(a)];
    }),
    [x, TRACK - 0.5, 0],
  ];
  return (
    <g>
      {box("portal", [0, x], [-RAIL_DEPTH, 0], [0, 1.4], "#000000", gravel)}
      {box("portalTop", [0.15, x - 0.25], [-RAIL_DEPTH + 0.15, -0.2], [1.4, 1.9], "#000000", { top: "var(--grass)", front: "var(--rock)", side: "var(--rock-side)" })}
      {face("arch", arch, "#141922", { stroke: "var(--edge)", strokeWidth: 1, vectorEffect: "non-scaling-stroke" })}
    </g>
  );
}

/** A platform beside the track with a canopy and a bench. */
function platform(b: Backdrop): ReactNode {
  const { x, w } = b.platform;
  const y0 = TRACK + 0.66;
  const y1 = -0.02;
  return (
    <g>
      {box("platform", [x, x + w], [y0, y1], [0, 0.26], "#000000", concrete)}
      {face("edgeLine", [[x, y0 + 0.03, 0.26], [x + w, y0 + 0.03, 0.26], [x + w, y0 + 0.09, 0.26], [x, y0 + 0.09, 0.26]], "#e8b13f", { stroke: "none" })}
      {box("bench", [x + w / 2 - 0.4, x + w / 2 + 0.4], [y1 - 0.2, y1 - 0.08], [0.26, 0.42], "#000000", { top: "var(--trunk)", front: "var(--trunk)", side: "var(--trunk-side)" })}
      {box("postA", [x + 0.35, x + 0.45], [y1 - 0.16, y1 - 0.06], [0.26, 1.42], "#3a3f47")}
      {box("postB", [x + w - 0.45, x + w - 0.35], [y1 - 0.16, y1 - 0.06], [0.26, 1.42], "#3a3f47")}
      {box("canopy", [x + 0.1, x + w - 0.1], [y0 + 0.04, y1], [1.42, 1.5], STRIPE)}
    </g>
  );
}

/** How high each step of a far mountain rises. */
const RISE = 0.6;

/**
 * A far mountain: a stepped peak with forest on its lower slopes, bare rock above, and snow on
 * the top steps. The sides are rock throughout and a shade darker than the park's, so the
 * range sits back.
 */
function mountain(m: Hill, key: string): ReactNode {
  const step = m.step ?? 0.3;
  const levels = Array.from({ length: m.levels }, (_, i) => i).filter((i) => Math.min(m.w, m.d) - i * step * 2 >= 0.5);
  const n = levels.length;
  // Each side steps in by a slightly different amount, so peaks aren't perfect pyramids.
  const skew = Math.sin(m.x * 2.3 + m.y) * 0.25;
  return (
    <g key={key}>
      {levels.map((i) => {
        const snow = i >= n - 2;
        const top = snow ? "var(--snow)" : i < Math.ceil(n * 0.35) ? "var(--leaf)" : "var(--rock)";
        return box(
          `${key}${i}`,
          [m.x + i * step * (1 + skew), m.x + m.w - i * step * (1 - skew)],
          [m.y + i * step * (1 - skew), m.y + m.d - i * step * (1 + skew)],
          [i * RISE, (i + 1) * RISE],
          "#000000",
          { top, front: i === n - 1 ? "var(--snow)" : "var(--rock-side)", side: "color-mix(in srgb, var(--rock-side) 78%, black)" },
        );
      })}
    </g>
  );
}

/** Everything behind the park, back to front: mountains, the tunnel, track, train, platform and the far hill. */
export function BackdropLayer({ world }: { world: World }) {
  const b = world.backdrop;
  if (!b) return null;
  const mountains = [...b.mountains].sort((m, n) => m.x + m.w / 2 + m.y + m.d / 2 - (n.x + n.w / 2 + n.y + n.d / 2));
  return (
    <g aria-hidden>
      {mountains.map((m, i) => mountain(m, `mountain${i}`))}
      {portal(b)}
      {track(world.W)}
      <Train backdrop={b} W={world.W} />
      {platform(b)}
      {hill({ x: b.exit, y: -RAIL_DEPTH, w: world.W - b.exit, d: RAIL_DEPTH, levels: 3, step: 0.22 }, "farHill")}
    </g>
  );
}
