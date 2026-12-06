import type { Vec3 } from "@/lib/iso";

/**
 * "In the world" vignettes: the same isometric yard, but with a person in it,
 * showing what the system does for them. Each world is pure data plus a
 * frame(t) function, so the choreography is testable without a browser.
 */

export type WorldTone = "plain" | "signal" | "alert";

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
};

export type GroundQuad = { pts: Vec3[]; fill: string; stroke?: string; dashed?: boolean };

export type WorldFrame = {
  boxes: WorldBox[];
  person: { at: Vec3; angle: number; walk: number; cane?: boolean };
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
  /** Loop length in seconds. */
  length: number;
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

export const sightlineWorld: World = {
  size: [12, 8],
  length: 12,
  still: 4.6,
  ground: [
    { pts: [[CURB_X, 0], [9.6, 0], [9.6, 8], [CURB_X, 8]], fill: "var(--road)" },
    ...Array.from({ length: 5 }, (_, i): GroundQuad => {
      const x = 7.2 + i * 0.5;
      return { pts: [[x, CROSSING[0]], [x + 0.28, CROSSING[0]], [x + 0.28, CROSSING[1]], [x, CROSSING[1]]], fill: "var(--plate)" };
    }),
    { pts: [[CURB_X, 0], [CURB_X, 8]], fill: "none", stroke: "var(--road-mark)" },
    { pts: [[9.6, 0], [9.6, 8]], fill: "none", stroke: "var(--road-mark)" },
  ],
  captions: [
    { at: 0, text: "A blind pedestrian walks toward a crossing. Every ~3 s, a frame from their camera reaches the SightLine server." },
    { at: 1.9, text: "LLaVA describes the scene, and the description mentions a car." },
    { at: 2.5, text: "“Car” is a hazard word, so the warning skips the speech queue." },
    { at: 3.3, text: "They hear it in under 2 s and wait at the curb while the car passes." },
    { at: 7.6, text: "Once the car has passed, they cross." },
  ],
  summary:
    "A blind pedestrian walks toward a crossing. Their camera's frame reaches the SightLine server, LLaVA spots a car, the warning jumps the speech queue, and they stop at the curb until the car has passed.",
  frame(t) {
    const x = walkerX(t);
    const walking = t < 3.6 || t >= 7.6;
    const head: Vec3 = [x, 4, 1.15];
    const cy = carY(t);
    const hazard = t >= 2.5 && cy < 8;
    const packets: WorldFrame["packets"] = [];
    if (t >= 0.9 && t < 1.9) packets.push({ at: lerp3([1.9, 4, 1.15], SERVER_TOP, easeInOut(seg(t, 0.9, 1.9))), tone: "signal" });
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
        },
        {
          id: "car",
          at: [7.55, cy],
          size: [1.5, CAR_LEN, 0.8],
          tone: hazard ? "alert" : "plain",
          opacity: Math.min(seg(cy, -CAR_LEN, 0), 1 - seg(cy, 7, 8)),
        },
      ],
      person: { at: [x, 4], angle: 0, walk: walking ? t * 9 : 0, cane: true },
      packets,
      bubble: t >= 3.3 && t < 6.4 ? "Car ahead. Stop." : undefined,
      fade: loopFade(t, 12),
    };
  },
};

/* ---------------------------------------------------------------------- Catch */

/** Fall angle in degrees: standing (0) to lying along the floor (120). */
export const fallAngle = (t: number) => 120 * seg(t, 2.6, 3.1) ** 2;
const CAMERA: Vec3 = [3.25, 0.32, 1.2];
const AWS_TOP: Vec3 = [9.9, 2.7, 1.1];
const PHONE: Vec3 = [8.75, 6.55, 0.12];

export const catchWorld: World = {
  size: [11, 8],
  length: 11.5,
  still: 7.2,
  ground: [{ pts: [[0, 0], [6.6, 0], [6.6, 7], [0, 7]], fill: "var(--road)" }],
  captions: [
    { at: 0, text: "A camera tracks 17 body keypoints for each person in the room, 30+ times a second." },
    { at: 2.6, text: "A fast drop, then a horizontal torso within about 0.8 s…" },
    { at: 3.4, text: "…then about a second of stillness confirms the fall." },
    { at: 4.4, text: "The incident frame goes to AWS, and Gemini writes a report." },
    { at: 6.1, text: "Within 2 s, the caregiver’s phone rings with the report." },
  ],
  summary:
    "A person falls at home. The camera sees a fast drop, a horizontal torso and then stillness, confirms the fall, sends the frame to AWS, and the caregiver's phone rings with a report.",
  frame(t) {
    const packets: WorldFrame["packets"] = [];
    if (t >= 4.4 && t < 5.3) packets.push({ at: lerp3(CAMERA, AWS_TOP, easeInOut(seg(t, 4.4, 5.3))), tone: "alert" });
    if (t >= 5.4 && t < 6.1) packets.push({ at: lerp3(AWS_TOP, PHONE, easeInOut(seg(t, 5.4, 6.1))), tone: "alert" });
    const sway = t < 2.6 ? Math.sin(t * 2.2) * 3 : 0;
    return {
      boxes: [
        { id: "wall-back", at: [0, 0], size: [6.6, 0.15, 1.5], back: true },
        { id: "wall-left", at: [0, 0.15], size: [0.15, 6.85, 1.5], back: true },
        { id: "camera", at: [3, 0.15, 1.05], size: [0.5, 0.35, 0.3], tone: "signal", label: "Camera", sub: "30+ FPS" },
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
        },
      ],
      person: { at: [3.6, 4.2], angle: fallAngle(t) + sway, walk: 0 },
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
