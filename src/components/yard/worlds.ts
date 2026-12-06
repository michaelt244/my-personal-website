import type { Vec3 } from "@/lib/iso";
import type { Pose } from "./figure";

/**
 * "In the world" vignettes: the same isometric yard, but with a person in it,
 * showing what the system does for them. Each world is pure data plus a
 * frame(t) function, so the choreography is testable without a browser.
 */

export type WorldTone = "plain" | "signal" | "alert";

export const TONE_FILL: Record<WorldTone, [top: string, left: string, right: string]> = {
  plain: ["var(--block-top)", "var(--block-left)", "var(--block-right)"],
  signal: ["var(--signal)", "var(--signal-left)", "var(--signal-right)"],
  alert: ["var(--alert)", "var(--alert-left)", "var(--alert-right)"],
};

/** One flat face (or, with two points, a line) of a drawn object. */
export type Poly = {
  pts: Vec3[];
  fill?: string;
  /** Outline colour; defaults to the edge ink. "none" for no outline. */
  stroke?: string;
  width?: number;
  opacity?: number;
  dashed?: boolean;
};

/** A drawn object made of faces, painted in order, sorted against others by `depth`. */
export type WorldProp = { id: string; depth: number; polys: Poly[]; opacity?: number };

export type WorldBox = {
  id: string;
  at: Vec3;
  size: [w: number, d: number, h: number];
  tone?: WorldTone;
  label?: string;
  sub?: string;
  labelAt?: "top" | "left";
  opacity?: number;
  /** Drawn before everything else (room walls), whatever its depth. */
  back?: boolean;
  /** Details painted on the box's faces (windows, slots, a lens). */
  decals?: Poly[];
};

export type GroundQuad = { pts: Vec3[]; fill: string; stroke?: string; dashed?: boolean };

export type WorldFrame = {
  boxes: WorldBox[];
  /** Unlabelled objects: the car, furniture. */
  props?: WorldProp[];
  person: Pose;
  packets: { at: Vec3; tone: Exclude<WorldTone, "plain"> }[];
  /** Spoken words, shown as a bubble over the person's head. */
  bubble?: string;
  /** Detection frame drawn around the person. */
  marker?: Exclude<WorldTone, "plain">;
  /** Stage chips in the corner (Catch's state machine). */
  chips?: { label: string; on: boolean }[];
  /** 0–1 phase of the phone's ring pulse, when it rings. */
  ring?: { at: Vec3; phase: number };
  /** Notification card next to the phone. */
  card?: { at: Vec3; title: string; body: string };
  /** Opacity of everything that moves, for the loop's fade. */
  fade: number;
};

export type World = {
  size: [w: number, d: number];
  /** Loop length in story seconds (the clock frame(t) runs on). */
  length: number;
  /**
   * How story time maps to screen time, as [screen s, story s] keyframes from
   * [0, 0] to [loop, length]. Busy moments play slower, so every caption stays
   * up long enough to read.
   */
  pace: [screen: number, story: number][];
  /** The moment shown as a still image under reduced motion. */
  still: number;
  ground: GroundQuad[];
  captions: { at: number; text: string }[];
  summary: string;
  frame: (t: number) => WorldFrame;
};

const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
/** Progress 0–1 of t through [a, b]. */
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: Vec3, b: Vec3, k: number): Vec3 => [
  lerp(a[0], b[0], k),
  lerp(a[1], b[1], k),
  lerp(a[2] ?? 0, b[2] ?? 0, k),
];
const easeInOut = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);
const loopFade = (t: number, length: number) => Math.min(seg(t, 0, 0.4), 1 - seg(t, length - 0.5, length));

/** The three visible faces of a box, as polys: the +y face, the +x face, the top. */
export function boxPolys([x, y, z = 0]: Vec3, [w, d, h]: [number, number, number], tone: WorldTone = "plain"): Poly[] {
  const t = z + h;
  const [top, left, right] = TONE_FILL[tone];
  return [
    { pts: [[x, y + d, z], [x + w, y + d, z], [x + w, y + d, t], [x, y + d, t]], fill: left },
    { pts: [[x + w, y, z], [x + w, y + d, z], [x + w, y + d, t], [x + w, y, t]], fill: right },
    { pts: [[x, y, t], [x + w, y, t], [x + w, y + d, t], [x, y + d, t]], fill: top },
  ];
}

/** A circle standing in the plane x = const (a wheel seen from the side). */
function discX(x: number, cy: number, cz: number, r: number): Vec3[] {
  return Array.from({ length: 20 }, (_, i): Vec3 => {
    const a = (i / 20) * Math.PI * 2;
    return [x, cy + r * Math.cos(a), cz + r * Math.sin(a)];
  });
}

/** A circle standing in the plane y = const (a lens on a wall). */
function discY(cx: number, y: number, cz: number, r: number): Vec3[] {
  return Array.from({ length: 16 }, (_, i): Vec3 => {
    const a = (i / 16) * Math.PI * 2;
    return [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
  });
}

/** A rectangle on the plane y = const, from (x0, z0) to (x1, z1). */
const onY = (y: number, x0: number, x1: number, z0: number, z1: number): Vec3[] => [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]];
/** A rectangle on the plane x = const, from (y0, z0) to (y1, z1). */
const onX = (x: number, y0: number, y1: number, z0: number, z1: number): Vec3[] => [[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]];
/** A rectangle on the floor plane z = const. */
const onZ = (z: number, x0: number, x1: number, y0: number, y1: number): Vec3[] => [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];

/** Story time at a given screen time into the loop. */
export function storyTime(world: World, screen: number): number {
  const p = world.pace;
  for (let i = 1; i < p.length; i++) {
    const [s0, t0] = p[i - 1];
    const [s1, t1] = p[i];
    if (screen <= s1) return t0 + (t1 - t0) * seg(screen, s0, s1);
  }
  return p[p.length - 1][1];
}

/** Screen time at which story time t is reached (inverse of storyTime). */
export function screenTime(world: World, t: number): number {
  const p = world.pace;
  for (let i = 1; i < p.length; i++) {
    const [s0, t0] = p[i - 1];
    const [s1, t1] = p[i];
    if (t <= t1) return s0 + (s1 - s0) * seg(t, t0, t1);
  }
  return p[p.length - 1][0];
}

/** The caption that is current at time t. */
export function captionAt(world: World, t: number): number {
  let i = 0;
  world.captions.forEach((c, k) => {
    if (t >= c.at) i = k;
  });
  return i;
}

/* ------------------------------------------------------------------ SightLine */

export const CURB_X = 7;
const CROSSING: [number, number] = [3.4, 4.6];
const CAR_LEN = 2.2;
/** Where the car's nose is (world y) at time t: it drives down the street from 2 s to 7.6 s. */
export const carY = (t: number) => lerp(-3, 10, seg(t, 2, 7.6));
/** Where the walker is (world x) at time t. */
export function walkerX(t: number) {
  if (t < 3.6) return lerp(0.8, 6.3, seg(t, 0, 3.6));
  if (t < 7.6) return 6.3;
  return lerp(6.3, 11.2, seg(t, 7.6, 10.8));
}

const SERVER_TOP: Vec3 = [1.4, 1.1, 1.3];
/** When the glasses capture a frame (every ~3 s), and how far the view reaches. */
export const CAPTURES = [0.5, 3.5, 6.5, 9.5];
const SCAN_REACH = 3.4;
const SCAN_HALF = (26 * Math.PI) / 180;

/**
 * The glasses' camera view: a cone from the lenses onto the ground ahead, and a
 * pulse that travels out across it each time a frame is captured.
 */
export function scan(eye: Vec3, t: number, hot: boolean, depth: number): WorldProp {
  const [ex, ey] = eye;
  const fill = hot ? "var(--alert)" : "var(--signal)";
  const ink = hot ? "var(--alert)" : "var(--signal-ink)";
  const ground = (r: number, a: number): Vec3 => [ex + r * Math.cos(a), ey + r * Math.sin(a), 0];
  const arc = (r: number): Vec3[] => Array.from({ length: 13 }, (_, i) => ground(r, -SCAN_HALF + (i / 12) * SCAN_HALF * 2));
  const pulses = CAPTURES.flatMap((c): Poly[] => {
    const k = seg(t, c, c + 1.1);
    if (t < c || k >= 1) return [];
    const r = 0.5 + k * (SCAN_REACH - 0.5);
    return [
      { pts: arc(r), fill: "none", stroke: ink, width: 2, opacity: 1 - k },
      { pts: arc(Math.max(0.4, r - 0.35)), fill: "none", stroke: ink, width: 1, opacity: (1 - k) * 0.5 },
    ];
  });
  return {
    id: "scan",
    depth,
    polys: [
      { pts: [eye, ...arc(SCAN_REACH)], fill, opacity: hot ? 0.16 : 0.12, stroke: "none" },
      { pts: [ground(SCAN_REACH, -SCAN_HALF), eye, ground(SCAN_REACH, SCAN_HALF)], fill: "none", stroke: ink, dashed: true, opacity: 0.6 },
      ...pulses,
    ],
  };
}

const CAR_X = 7.55;
const CAR_W = 1.5;

/** A small hatchback driving toward +y: body, sloped cabin, glass, wheels, headlights. */
export function car(x: number, y: number, tone: WorldTone, opacity: number): WorldProp {
  const [top, left, right] = TONE_FILL[tone];
  const W = CAR_W;
  const L = CAR_LEN;
  const z0 = 0.16;
  const zt = 0.58;
  const zc = 0.96;
  const [c0, c1] = [x + 0.12, x + W - 0.12];
  const [b0, b1] = [y + 0.32, y + 1.78]; // cabin base, rear to front
  const [t0, t1] = [y + 0.62, y + 1.36]; // roof, rear to front
  const glass = "var(--road-mark)";
  const wheel = (wx: number, wy: number): Poly[] => [
    { pts: discX(wx, wy, 0.21, 0.21), fill: "var(--ink)" },
    { pts: discX(wx + 0.005, wy, 0.21, 0.09), fill: "var(--road-mark)", stroke: "none" },
  ];
  const ins = (a: Vec3, b: Vec3, k: number): Vec3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, (a[2] ?? 0) + ((b[2] ?? 0) - (a[2] ?? 0)) * k];
  // Windscreen: the front slope, inset.
  const ws: Vec3[] = [[c0, b1, zt], [c1, b1, zt], [c1, t1, zc], [c0, t1, zc]];
  const wsGlass: Vec3[] = [ins(ins(ws[0], ws[3], 0.15), ins(ws[1], ws[2], 0.15), 0.08), ins(ins(ws[1], ws[2], 0.15), ins(ws[0], ws[3], 0.15), 0.08), ins(ins(ws[2], ws[1], 0.12), ins(ws[3], ws[0], 0.12), 0.08), ins(ins(ws[3], ws[0], 0.12), ins(ws[2], ws[1], 0.12), 0.08)];
  return {
    id: "car",
    depth: x + W + y + L,
    opacity,
    polys: [
      { pts: onZ(0, x + 0.1, x + W + 0.12, y + 0.12, y + L), fill: "var(--shadow)", stroke: "none" },
      ...wheel(x, y + 0.5),
      ...wheel(x, y + 1.72),
      ...boxPolys([x, y, z0], [W, L, zt - z0], tone),
      // Cabin: rear slope, roof, side, windscreen.
      { pts: [[c0, b0, zt], [c1, b0, zt], [c1, t0, zc], [c0, t0, zc]], fill: top },
      { pts: [[c0, t0, zc], [c1, t0, zc], [c1, t1, zc], [c0, t1, zc]], fill: top },
      { pts: [[c1, b0, zt], [c1, b1, zt], [c1, t1, zc], [c1, t0, zc]], fill: right },
      { pts: ws, fill: left },
      // Side windows, split by the door pillar.
      { pts: [[c1, b0 + 0.16, zt + 0.05], [c1, y + 1.02, zt + 0.05], [c1, y + 1.02, zc - 0.05], [c1, t0 + 0.05, zc - 0.05]], fill: glass },
      { pts: [[c1, y + 1.1, zt + 0.05], [c1, b1 - 0.16, zt + 0.05], [c1, t1 - 0.05, zc - 0.05], [c1, y + 1.1, zc - 0.05]], fill: glass },
      { pts: wsGlass, fill: glass },
      // Door line and handle on the body side.
      { pts: [[x + W, y + 1.06, z0 + 0.06], [x + W, y + 1.06, zt]], stroke: right === "var(--block-right)" ? "var(--road-mark)" : "var(--edge)", width: 1 },
      { pts: onX(x + W, y + 1.18, y + 1.34, zt - 0.12, zt - 0.08), fill: "var(--edge)", stroke: "none" },
      // Headlights on the nose.
      { pts: onY(y + L, x + 0.14, x + 0.42, z0 + 0.2, z0 + 0.32), fill: "var(--plate)", width: 0.8 },
      { pts: onY(y + L, x + W - 0.42, x + W - 0.14, z0 + 0.2, z0 + 0.32), fill: "var(--plate)", width: 0.8 },
      ...wheel(x + W + 0.01, y + 0.5),
      ...wheel(x + W + 0.01, y + 1.72),
    ],
  };
}

export const sightlineWorld: World = {
  size: [12, 8],
  length: 12,
  pace: [[0, 0], [5.2, 1.9], [10.4, 3.3], [15.4, 7.6], [20.4, 12]],
  still: 4.6,
  ground: [
    { pts: [[CURB_X, 0], [9.6, 0], [9.6, 8], [CURB_X, 8]], fill: "var(--road)" },
    ...Array.from({ length: 5 }, (_, i): GroundQuad => {
      const x = 7.2 + i * 0.5;
      return { pts: [[x, CROSSING[0]], [x + 0.28, CROSSING[0]], [x + 0.28, CROSSING[1]], [x, CROSSING[1]]], fill: "var(--plate)" };
    }),
    { pts: [[CURB_X, 0], [CURB_X, 8]], fill: "none", stroke: "var(--road-mark)" },
    { pts: [[9.6, 0], [9.6, 8]], fill: "none", stroke: "var(--road-mark)" },
    // Tactile paving at the kerb, the bumps a cane finds before the road.
    { pts: onZ(0, 6.5, 6.95, CROSSING[0], CROSSING[1]), fill: "var(--block-right)" },
    ...Array.from({ length: 3 * 5 }, (_, i): GroundQuad => {
      const x = 6.58 + (i % 3) * 0.13;
      const y = CROSSING[0] + 0.12 + Math.floor(i / 3) * 0.22;
      return { pts: onZ(0, x, x + 0.06, y, y + 0.06), fill: "var(--road-mark)" };
    }),
    // A lane line beyond the car.
    ...Array.from({ length: 4 }, (_, i): GroundQuad => ({ pts: [[9.3, i * 2 + 0.3], [9.3, i * 2 + 1.2]], fill: "none", stroke: "var(--road-mark)" })),
  ],
  captions: [
    { at: 0, text: "A blind pedestrian walks toward a crossing. Every ~3 s, their Ray-Ban glasses send a frame to the SightLine server." },
    { at: 1.9, text: "The server describes the scene and mentions a car. “Car” means danger, so the warning skips ahead of everything else." },
    { at: 3.3, text: "They hear it in under 2 s and wait at the curb while the car passes." },
    { at: 7.6, text: "Once the car has passed, they cross." },
  ],
  summary:
    "A blind pedestrian walks toward a crossing. Their camera's frame reaches the SightLine server, LLaVA spots a car, the warning jumps the speech queue, and they stop at the curb until the car has passed.",
  frame(t) {
    const x = walkerX(t);
    const walking = t < 3.6 || t >= 7.6;
    const head: Vec3 = [x + 0.15, 4, 1.58]; // the glasses' camera
    const cy = carY(t);
    const hazard = t >= 2.5 && cy < 8;
    const packets: WorldFrame["packets"] = [];
    if (t >= 0.9 && t < 1.9) packets.push({ at: lerp3([walkerX(0.9) + 0.15, 4, 1.58], SERVER_TOP, easeInOut(seg(t, 0.9, 1.9))), tone: "signal" });
    if (t >= 2.5 && t < 3.3) packets.push({ at: lerp3(SERVER_TOP, head, easeInOut(seg(t, 2.5, 3.3))), tone: "alert" });
    return {
      boxes: [
        {
          id: "server",
          at: [0.6, 0.4],
          size: [1.6, 1.4, 1.3],
          tone: t >= 1.9 && t < 2.5 ? "signal" : "plain",
          label: "SightLine server",
          sub: "LLaVA on AMD",
          decals: [0.35, 0.65, 0.95].flatMap((z): Poly[] => [
            { pts: [[2.2, 0.55, z], [2.2, 1.6, z]], stroke: "var(--edge)", width: 1 },
            { pts: onX(2.2, 1.62, 1.7, z + 0.06, z + 0.14), fill: "var(--signal)", stroke: "none" },
          ]),
        },
      ],
      props: [
        // Under the walker and the car, so the cone reads as lying on the ground ahead.
        scan(head, t, hazard && t < 6.4, x + 4 - 1),
        car(CAR_X, cy, hazard ? "alert" : "plain", Math.min(seg(cy, -CAR_LEN, 0), 1 - seg(cy, 7, 8))),
      ],
      person: { at: [x, 4], angle: 0, walk: walking ? t * 9 : 0, cane: true, glasses: true },
      packets,
      bubble: t >= 3.3 && t < 6.4 ? "Car ahead. Stop." : undefined,
      fade: loopFade(t, 12),
    };
  },
};

/* ---------------------------------------------------------------------- Catch */

/** Fall angle in degrees: standing (0) to lying on the floor (90). */
export const fallAngle = (t: number) => 90 * seg(t, 2.6, 3.1) ** 2;
const CAMERA: Vec3 = [3.25, 0.32, 1.2];
const AWS_TOP: Vec3 = [9.9, 2.7, 1.1];
const PHONE: Vec3 = [8.75, 6.55, 0.12];
const ROOM: [number, number] = [6.6, 7];
const WALL = 1.5;
/** Facing a little right of the viewer, so a fall reads as a body lying across the floor. */
const FACING: [number, number] = [0.876, -0.482];

/** The living room: walls with a window, door and picture; a sofa; a side table and lamp. */
const room: WorldProp[] = [
  {
    id: "wall-back",
    depth: -100,
    polys: [
      ...boxPolys([0, 0], [ROOM[0], 0.15, WALL]),
      { pts: onY(0.15, 4.3, 5.9, 0.55, 1.3), fill: "var(--plate)" },
      { pts: onY(0.15, 4.38, 5.82, 0.62, 1.23), fill: "var(--road-mark)", opacity: 0.45, stroke: "none" },
      { pts: [[5.1, 0.15, 0.55], [5.1, 0.15, 1.3]], width: 1 },
      { pts: [[4.3, 0.15, 0.92], [5.9, 0.15, 0.92]], width: 1 },
    ],
  },
  {
    id: "wall-left",
    depth: -99,
    polys: [
      ...boxPolys([0, 0.15], [0.15, ROOM[1] - 0.15, WALL]),
      { pts: onX(0.15, 4.7, 5.8, 0, 1.25), fill: "var(--block-right)" },
      { pts: onX(0.15, 4.84, 4.92, 0.58, 0.64), fill: "var(--edge)", stroke: "none" },
      { pts: onX(0.15, 2.0, 3.0, 0.7, 1.18), fill: "var(--plate)" },
      { pts: [[0.15, 2.1, 0.78], [0.15, 2.45, 1.02], [0.15, 2.65, 0.86], [0.15, 2.9, 1.08]], fill: "none", stroke: "var(--signal-ink)", width: 1.2 },
    ],
  },
  {
    // What the camera sees: a faint cone onto the floor.
    id: "camera-view",
    depth: -98,
    polys: [{ pts: [[3.25, 0.5, 1.2], [1.4, ROOM[1], 0], [ROOM[0], 2.6, 0]], fill: "var(--signal)", opacity: 0.1, stroke: "var(--signal-ink)", dashed: true, width: 1 }],
  },
  {
    id: "sofa",
    depth: 3.9,
    polys: [
      ...boxPolys([0.4, 0.3], [2.3, 0.85, 0.36]),
      { pts: [[1.55, 0.55, 0.36], [1.55, 1.15, 0.36]], stroke: "var(--road-mark)", width: 1 },
      ...boxPolys([0.4, 0.3, 0.36], [2.3, 0.25, 0.42]),
      ...boxPolys([0.4, 0.3, 0.36], [0.24, 0.85, 0.16]),
      ...boxPolys([2.46, 0.3, 0.36], [0.24, 0.85, 0.16]),
    ],
  },
  {
    id: "table",
    depth: 7.2,
    polys: [
      ...boxPolys([5.95, 0.35], [0.06, 0.06, 0.5]),
      ...boxPolys([5.95, 0.85], [0.06, 0.06, 0.5]),
      ...boxPolys([6.45, 0.35], [0.06, 0.06, 0.5]),
      ...boxPolys([6.45, 0.85], [0.06, 0.06, 0.5]),
      ...boxPolys([5.9, 0.3, 0.5], [0.66, 0.66, 0.06]),
      ...boxPolys([6.2, 0.6, 0.56], [0.06, 0.06, 0.4]),
      ...boxPolys([6.04, 0.44, 0.92], [0.38, 0.38, 0.26]),
    ],
  },
];

export const catchWorld: World = {
  size: [11, 8],
  length: 11.5,
  pace: [[0, 0], [4, 2.6], [9.5, 4.4], [14, 6.1], [19.5, 11.5]],
  still: 7.2,
  ground: [
    { pts: onZ(0, 0, ROOM[0], 0, ROOM[1]), fill: "var(--road)" },
    // Floorboards.
    ...Array.from({ length: 9 }, (_, i): GroundQuad => ({ pts: [[0.15, 0.85 + i * 0.7], [ROOM[0], 0.85 + i * 0.7]], fill: "none", stroke: "var(--line)" })),
    { pts: onZ(0, 2.2, 5.6, 2.2, 5.4), fill: "var(--plate)", stroke: "var(--road-mark)" },
    { pts: onZ(0, 2.4, 5.4, 2.4, 5.2), fill: "none", stroke: "var(--line)" },
  ],
  captions: [
    { at: 0, text: "The camera follows 17 points on each person’s body, more than 30 times a second." },
    { at: 2.6, text: "A fast drop, a body lying flat within about 0.8 s, then about a second of not moving: that’s a fall." },
    { at: 4.4, text: "A picture of the fall goes to AWS, and Gemini writes a short report." },
    { at: 6.1, text: "Within 2 s, the caregiver’s phone rings with the report." },
  ],
  summary:
    "A person falls at home. The camera sees a fast drop, a horizontal torso and then stillness, confirms the fall, sends the frame to AWS, and the caregiver's phone rings with a report.",
  frame(t) {
    const packets: WorldFrame["packets"] = [];
    if (t >= 4.4 && t < 5.3) packets.push({ at: lerp3(CAMERA, AWS_TOP, easeInOut(seg(t, 4.4, 5.3))), tone: "alert" });
    if (t >= 5.4 && t < 6.1) packets.push({ at: lerp3(AWS_TOP, PHONE, easeInOut(seg(t, 5.4, 6.1))), tone: "alert" });
    const sway = t < 2.6 ? Math.sin(t * 2.2) * 2 : 0;
    return {
      boxes: [
        {
          id: "camera",
          at: [3, 0.15, 1.05],
          size: [0.5, 0.35, 0.3],
          tone: "signal",
          label: "Camera",
          sub: "30+ FPS",
          decals: [{ pts: discY(3.25, 0.5, 1.2, 0.09), fill: "var(--ink)" }],
        },
        {
          id: "aws",
          at: [9.1, 2],
          size: [1.6, 1.4, 1.1],
          tone: t >= 5.3 && t < 5.4 + 0.7 ? "alert" : "plain",
          label: "AWS",
          sub: "S3 · DynamoDB · Gemini",
        },
        {
          id: "phone",
          at: [8.4, 6],
          size: [0.7, 1.1, 0.12],
          tone: t >= 6.1 && t < 10.8 ? "alert" : "plain",
          label: "Caregiver’s phone",
          labelAt: "left",
          decals: [{ pts: onZ(0.121, 8.48, 9.02, 6.08, 7.0), fill: t >= 6.1 && t < 10.8 ? "var(--plate)" : "var(--road-mark)", stroke: "none" }],
        },
      ],
      props: room,
      person: { at: [3.4, 4.6], angle: fallAngle(t) + sway, walk: 0, facing: FACING },
      packets,
      marker: t < 2.6 ? "signal" : "alert",
      chips: [
        { label: "Descent", on: t >= 2.7 },
        { label: "Horizontal", on: t >= 3.05 },
        { label: "Still", on: t >= 4.2 },
      ],
      ring: t >= 6.1 && t < 10.8 ? { at: PHONE, phase: ((t - 6.1) / 0.9) % 1 } : undefined,
      card:
        t >= 6.4 && t < 10.8
          ? { at: [9.1, 6, 0.12], title: "Fall detected", body: "Gemini report ready" }
          : undefined,
      fade: loopFade(t, 11.5),
    };
  },
};

export const worlds: Record<string, World> = {
  sightline: sightlineWorld,
  catch: catchWorld,
};
