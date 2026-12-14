"use client";

import { type ReactNode, type RefObject, useEffect, useId, useMemo, useRef } from "react";
import { boxFaces, iso, TILE, type Vec3 } from "@/lib/iso";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import { box, edge, face, stroke } from "./draw";
import { hill } from "./scenery";
import { type Backdrop, type Hill, RAIL_DEPTH, type World } from "./world";

/**
 * Getting around the guestbook worlds: the railway behind the park and the mountains beyond
 * it, drawn before anything in the park, and the street with its bus, drawn after.
 */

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

/**
 * Runs a vehicle's loop on `ref`, paused while its scene is off screen (or its dialog closed),
 * and not at all with reduced motion, when the vehicle waits where its `style` parks it.
 */
type Loop = { frames: Keyframe[]; options: KeyframeAnimationOptions };

function useLoop(ref: RefObject<SVGGElement | null>, loop: Loop, reduce: boolean) {
  useEffect(() => {
    const g = ref.current;
    if (!g || reduce) return;
    const run = g.animate(loop.frames, { ...loop.options, iterations: Infinity });
    const seen = new IntersectionObserver(([e]) => (e.isIntersecting ? run.play() : run.pause()));
    seen.observe(g.ownerSVGElement ?? g);
    return () => {
      seen.disconnect();
      run.cancel();
    };
  }, [ref, loop, reduce]);
}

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

/** Where the train's group goes to put its tail at x. */
const trainAt = (x: number) => `translate(${x * STEP_X}px, ${x * STEP_Y}px)`;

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

  const loop = useMemo(
    () => ({
      frames: [
        { transform: trainAt(backdrop.tunnel - LENGTH - 0.2), offset: 0 },
        { transform: trainAt(backdrop.tunnel - LENGTH - 0.2), offset: 1 - RUN_MS / PERIOD_MS },
        { transform: trainAt(W + 0.2), offset: 1 },
      ],
      // The first run comes a couple of seconds after the page opens.
      options: { duration: PERIOD_MS, delay: -PERIOD_MS + RUN_MS + 2500 },
    }),
    [backdrop.tunnel, W],
  );
  useLoop(ref, loop, reduce);

  // Only the open stretch of track shows the train: between the tunnel and the edge of the land.
  const open = boxFaces(backdrop.tunnel, -RAIL_DEPTH, 0, W - backdrop.tunnel, RAIL_DEPTH, RAIL_TOP + HEIGHT + 0.2);
  return (
    <g clipPath={`url(#${clip})`}>
      <clipPath id={clip}>
        <polygon points={open.top} />
        <polygon points={open.left} />
        <polygon points={open.right} />
      </clipPath>
      <g ref={ref} style={reduce ? { transform: trainAt(parked) } : undefined}>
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
      {b.street ? farMound(b, world.W) : hill({ x: b.exit, y: -RAIL_DEPTH, w: world.W - b.exit, d: RAIL_DEPTH, levels: 3, step: 0.22 }, "farHill")}
    </g>
  );
}

/** The hill at the far end of the track, tall enough for the street to come out of it too. */
function farMound(b: Backdrop, W: number): ReactNode {
  const street = b.street!;
  const cx = street.x + street.w / 2;
  const half = street.w / 2 - 0.05;
  const arch: Vec3[] = [
    [cx - half, 0, 0],
    ...Array.from({ length: 9 }, (_, i): Vec3 => {
      const a = (i / 8) * Math.PI;
      return [cx - half * Math.cos(a), 0, 0.95 + 0.35 * Math.sin(a)];
    }),
    [cx + half, 0, 0],
  ];
  return (
    <g>
      {box("farMound", [b.exit, W], [-RAIL_DEPTH, 0], [0, 1.6], "#000000", gravel)}
      {box("farMoundTop", [b.exit + 0.25, W - 0.15], [-RAIL_DEPTH + 0.15, -0.2], [1.6, 2.1], "#000000", { top: "var(--grass)", front: "var(--rock)", side: "var(--rock-side)" })}
      {face("roadArch", arch, "#141922", { stroke: "var(--edge)", strokeWidth: 1, vectorEffect: "non-scaling-stroke" })}
    </g>
  );
}

/** The bus: long along y, its front at y = BUS_LENGTH, coloured like a city bus. */
const BUS_LENGTH = 2.6;
const BUS_BODY = "#d9573b";
/** Screen step per world unit along y, which runs down and to the left. */
const STEP_Y_X = -Math.cos(Math.PI / 6) * TILE;
const STEP_Y_Y = 0.5 * TILE;
const BUS_PERIOD_MS = 26000;

/** Where the bus's group goes to put its back at y. */
const busAt = (y: number) => `translate(${y * STEP_Y_X}px, ${y * STEP_Y_Y}px)`;

function bus(x0: number, x1: number): ReactNode {
  const L = BUS_LENGTH;
  const z0 = 0.16;
  const z1 = 1.05;
  const windows: ReactNode[] = [];
  for (let y = 0.35; y < L - 0.8; y += 0.42) {
    windows.push(face(`busWindow${y}`, [[x1, y, 0.62], [x1, y + 0.34, 0.62], [x1, y + 0.34, 0.9], [x1, y, 0.9]], GLASS, { stroke: "none" }));
  }
  const wheel = (y: number) => face(`busWheel${y}`, [[x1 + 0.005, y - 0.2, 0.02], [x1 + 0.005, y + 0.2, 0.02], [x1 + 0.005, y + 0.2, 0.3], [x1 + 0.005, y - 0.2, 0.3]], "#1b1f2a", { stroke: "none" });
  return (
    <g>
      {box("busBody", [x0, x1], [0, L], [z0, z1], BUS_BODY)}
      {box("busRoof", [x0 + 0.08, x1 - 0.08], [0.25, L - 0.35], [z1, z1 + 0.07], "#f3f5f8")}
      {windows}
      {face("busDoor", [[x1, L - 0.68, z0 + 0.04], [x1, L - 0.3, z0 + 0.04], [x1, L - 0.3, 0.9], [x1, L - 0.68, 0.9]], GLASS, { stroke: "none" })}
      {face("busStripe", [[x1, 0, 0.42], [x1, L - 0.7, 0.42], [x1, L - 0.7, 0.48], [x1, 0, 0.48]], "#f3f5f8", { stroke: "none" })}
      {face("busScreen", [[x0 + 0.06, L, 0.5], [x1 - 0.06, L, 0.5], [x1 - 0.06, L, 0.95], [x0 + 0.06, L, 0.95]], GLASS, { stroke: "none" })}
      {face("busLampL", [[x0 + 0.08, L, 0.26], [x0 + 0.2, L, 0.26], [x0 + 0.2, L, 0.33], [x0 + 0.08, L, 0.33]], "#f6e7a6", { stroke: "none" })}
      {face("busLampR", [[x1 - 0.2, L, 0.26], [x1 - 0.08, L, 0.26], [x1 - 0.08, L, 0.33], [x1 - 0.2, L, 0.33]], "#f6e7a6", { stroke: "none" })}
      {wheel(0.55)}
      {wheel(L - 1.05)}
    </g>
  );
}

/** A bus shelter beside the street: a glass back, a roof, a bench and a stop sign on a pole. */
function shelter(street: NonNullable<Backdrop["street"]>): ReactNode {
  const x0 = street.x + street.w + 0.15;
  const x1 = x0 + 0.85;
  const y0 = street.stop - 0.75;
  const y1 = street.stop + 0.75;
  return (
    <g>
      {box("shelterBase", [x0, x1], [y0, y1], [0, 0.06], "#000000", concrete)}
      {box("shelterBack", [x1 - 0.06, x1], [y0, y1], [0.06, 1.2], "#000000", { top: "#c9d2de", front: "#b9d6e8", side: "#9cc3db" })}
      {box("shelterBench", [x1 - 0.42, x1 - 0.08], [y0 + 0.25, y1 - 0.25], [0.3, 0.38], "#000000", { top: "var(--trunk)", front: "var(--trunk)", side: "var(--trunk-side)" })}
      {box("shelterPost", [x0 + 0.04, x0 + 0.1], [y1 - 0.1, y1 - 0.04], [0.06, 1.2], "#3a3f47")}
      {box("shelterRoof", [x0 - 0.05, x1 + 0.05], [y0 - 0.05, y1 + 0.05], [1.2, 1.28], STRIPE)}
      {box("stopPole", [x0 + 0.05, x0 + 0.1], [y0 - 0.45, y0 - 0.4], [0, 1.5], "#3a3f47")}
      {box("stopSign", [x0 + 0.02, x0 + 0.13], [y0 - 0.62, y0 - 0.23], [1.22, 1.6], "#e8b13f")}
    </g>
  );
}

/**
 * The bus comes out of the far hill, pulls in at the stop, waits, and drives off the front of
 * the park. Drawn after everything in the park: nothing stands to the right of the street, so
 * nothing there should ever cover it. With reduced motion it waits at the stop.
 */
function Bus({ street, D }: { street: NonNullable<Backdrop["street"]>; D: number }) {
  const ref = useRef<SVGGElement>(null);
  const reduce = usePrefersReducedMotion();
  const clip = `street${useId().replace(/:/g, "")}`;
  const stopped = street.stop - BUS_LENGTH / 2;
  const loop = useMemo(() => {
    const hidden = busAt(-BUS_LENGTH - 0.2);
    const gone = busAt(D + 0.2);
    return {
      frames: [
        { transform: hidden, offset: 0 },
        { transform: hidden, offset: 0.3, easing: "ease-out" },
        { transform: busAt(stopped), offset: 0.48 },
        { transform: busAt(stopped), offset: 0.62, easing: "ease-in" },
        { transform: gone, offset: 0.84 },
        { transform: gone, offset: 1 },
      ],
      options: { duration: BUS_PERIOD_MS, delay: -BUS_PERIOD_MS * 0.26 },
    };
  }, [stopped, D]);
  useLoop(ref, loop, reduce);
  const open = boxFaces(street.x, 0, 0, street.w, D, 1.4);
  // The bus keeps to the lane nearer the stop.
  const x1 = street.x + street.w - 0.1;
  return (
    <g clipPath={`url(#${clip})`}>
      <clipPath id={clip}>
        <polygon points={open.top} />
        <polygon points={open.left} />
        <polygon points={open.right} />
      </clipPath>
      <g ref={ref} style={reduce ? { transform: busAt(stopped) } : undefined}>
        {bus(x1 - 0.66, x1)}
      </g>
    </g>
  );
}

/** The street's bus and its stop, drawn after the park. */
export function StreetLayer({ world }: { world: World }) {
  const street = world.backdrop?.street;
  if (!street) return null;
  return (
    <g aria-hidden>
      <Bus street={street} D={world.D} />
      {shelter(street)}
    </g>
  );
}
