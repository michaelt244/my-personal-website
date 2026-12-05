import type { Vec3 } from "@/lib/iso";

export type Tone = "plain" | "signal" | "alert";

export type BlockSpec = {
  id: string;
  at: [x: number, y: number];
  size: [w: number, d: number, h: number];
  label?: string;
  sub?: string;
  tone?: Tone;
  /** Where the label stands: above the block (default) or beside it, for blocks near the front. */
  labelAt?: "top" | "left" | "right";
};

export type FlowSpec = {
  path: Vec3[];
  count: number;
  /** World units per second. */
  speed: number;
  tone: Exclude<Tone, "plain"> | "ink";
};

export type Scene = {
  /** Ground plate in world units. */
  size: [w: number, d: number];
  blocks: BlockSpec[];
  roads: Vec3[][];
  flows: FlowSpec[];
  /** What the animation shows, in one sentence (alt text and reduced-motion caption). */
  summary: string;
  readouts: { value: string; label: string }[];
};

type V2 = [number, number];

/** Offset an axis-aligned polyline sideways (to the left of travel) by o. */
export function offsetPath(path: V2[], o: number): Vec3[] {
  const normal = (a: V2, b: V2): V2 => {
    const dx = Math.sign(b[0] - a[0]);
    const dy = Math.sign(b[1] - a[1]);
    return [-dy, dx];
  };
  return path.map((v, i) => {
    const prev = i > 0 ? normal(path[i - 1], v) : null;
    const next = i < path.length - 1 ? normal(v, path[i + 1]) : null;
    const a = prev ?? next!;
    const b = next ?? prev!;
    const same = a[0] === b[0] && a[1] === b[1];
    const nx = same ? a[0] : a[0] + b[0];
    const ny = same ? a[1] : a[1] + b[1];
    return [v[0] + nx * o, v[1] + ny * o, 0];
  });
}

/** Out along one lane, back along the other. */
export function roundTrip(path: V2[], o = 0.16): Vec3[] {
  return [...offsetPath(path, o), ...offsetPath([...path].reverse(), o)];
}

const w = (path: V2[]): Vec3[] => path.map(([x, y]) => [x, y, 0]);

const wave: Scene = {
  size: [12, 9],
  blocks: [
    { id: "users", at: [0.4, 3.6], size: [1.4, 1.4, 0.5], label: "Users", sub: "120 daily" },
    { id: "api", at: [4, 3.4], size: [1.8, 1.8, 1.3], label: "API", sub: "FastAPI" },
    { id: "redis", at: [8.8, 0.5], size: [1.6, 1.4, 0.8], label: "Redis", sub: "feed cache", tone: "signal" },
    { id: "pg", at: [8.8, 6.4], size: [1.8, 1.8, 1.7], label: "Postgres", sub: "indexed joins", labelAt: "right" },
  ],
  roads: [
    w([[1.1, 4.3], [4.9, 4.3], [7.4, 4.3], [7.4, 1.2], [9.6, 1.2]]),
    w([[7.4, 4.3], [7.4, 7.3], [9.7, 7.3]]),
  ],
  flows: [
    { path: roundTrip([[1.1, 4.3], [4.9, 4.3], [7.4, 4.3], [7.4, 1.2], [9.6, 1.2]]), count: 7, speed: 1.7, tone: "signal" },
    { path: roundTrip([[4.9, 4.3], [7.4, 4.3], [7.4, 7.3], [9.7, 7.3]]), count: 2, speed: 1.2, tone: "ink" },
  ],
  summary:
    "Requests from the app reach the FastAPI server; most feed reads are answered by the Redis cache and the rest go to Postgres.",
  readouts: [
    { value: "400 → 60 ms", label: "feed latency" },
    { value: "10K", label: "requests / day" },
  ],
};

const penguinTiers = [0.95, 2.55, 4.15, 5.75, 7.35];
const penguinCounts = [4, 3, 2, 1, 1];

const penguin: Scene = {
  size: [12, 8.4],
  blocks: [
    { id: "chat", at: [0.3, 3.5], size: [1.3, 1.3, 0.5], label: "Group chat", sub: "@mention" },
    { id: "relay", at: [3, 3.4], size: [1.5, 1.5, 1], label: "Mac relay", sub: "BlueBubbles · tunnel" },
    { id: "router", at: [5.9, 3.4], size: [1.5, 1.5, 1.3], label: "Router", sub: "picks a tier" },
    ...penguinTiers.map((y, i): BlockSpec => {
      // Tier 1 (smallest model) stands at the front, tier 5 at the back.
      const tier = penguinTiers.length - i;
      return {
        id: `tier${tier}`,
        at: [9.4, y - 0.6],
        size: [1.4, 1.2, 0.4 + (tier - 1) * 0.38],
        tone: tier <= 2 ? "signal" : "plain",
        ...(tier === 1 ? { label: "Tiers 1–2", sub: "sub-2B models", labelAt: "right" as const } : {}),
        ...(tier === 5 ? { label: "Tier 5", sub: "largest model" } : {}),
      };
    }),
  ],
  roads: [
    w([[0.95, 4.15], [6.65, 4.15], [8.4, 4.15]]),
    w([[8.4, 0.95], [8.4, 7.35]]),
    ...penguinTiers.map((y) => w([[8.4, y], [10.1, y]])),
  ],
  flows: penguinTiers.map((y, i) => {
    const tier = penguinTiers.length - i;
    return {
      path: roundTrip(
        ([[0.95, 4.15], [6.65, 4.15], [8.4, 4.15], [8.4, y], [10.1, y]] as V2[]).filter(
          (p, k, arr) => k === 0 || p[0] !== arr[k - 1][0] || p[1] !== arr[k - 1][1],
        ),
      ),
      count: penguinCounts[tier - 1],
      speed: 1.6,
      tone: tier <= 2 ? ("signal" as const) : ("ink" as const),
    };
  }),
  summary:
    "A group-chat mention travels through a Mac relay to a router that sends most queries to the two smallest model tiers and escalates the rest.",
  readouts: [
    { value: "65%", label: "of queries on sub-2B models" },
    { value: "5", label: "model tiers" },
  ],
};

const sightline: Scene = {
  size: [12, 8],
  blocks: [
    { id: "camera", at: [0.3, 3], size: [1.2, 1.2, 0.5], label: "Glasses", sub: "Meta Ray-Ban" },
    { id: "filter", at: [3.2, 2.9], size: [1.4, 1.4, 0.9], label: "Dedupe", sub: "skips similar frames" },
    { id: "skipped", at: [3.3, 0.1], size: [1.2, 1, 0.3], label: "Skipped" },
    { id: "queue", at: [6.2, 2.9], size: [2.2, 1.4, 0.6], label: "Priority queue", sub: "async" },
    { id: "vision", at: [9.6, 2.7], size: [1.8, 1.8, 1.5], label: "Vision model", sub: "LLaVA · Gemini Flash" },
    { id: "speech", at: [9.8, 6.4], size: [1.2, 1.2, 0.6], label: "Speech", sub: "to the wearer", tone: "signal", labelAt: "left" },
  ],
  roads: [
    w([[0.9, 3.6], [10.5, 3.6], [10.5, 7]]),
    w([[3.9, 3.6], [3.9, 0.6]]),
    w([[5.4, 3.6], [5.4, 4.9], [9, 4.9], [9, 3.6]]),
  ],
  flows: [
    { path: w([[0.9, 3.6], [3.9, 3.6], [3.9, 0.6]]), count: 3, speed: 1.5, tone: "ink" },
    { path: w([[0.9, 3.6], [10.5, 3.6], [10.5, 7]]), count: 3, speed: 1.5, tone: "signal" },
    { path: w([[0.9, 3.6], [5.4, 3.6], [5.4, 4.9], [9, 4.9], [9, 3.6], [10.5, 3.6], [10.5, 7]]), count: 1, speed: 3.2, tone: "alert" },
  ],
  summary:
    "Camera frames are deduplicated before the vision model sees them, and hazard alerts take a fast lane around the queue to reach speech first.",
  readouts: [
    { value: "< 2 s", label: "frame to speech" },
    { value: "60%", label: "fewer vision calls" },
  ],
};

const catchScene: Scene = {
  size: [12, 8],
  blocks: [
    { id: "camera", at: [0.3, 3], size: [1.2, 1.2, 0.5], label: "Camera", sub: "30+ FPS" },
    { id: "pose", at: [3, 2.8], size: [1.8, 1.6, 1.2], label: "Pose model", sub: "YOLOv8 · TensorRT" },
    { id: "s1", at: [6.2, 3], size: [0.6, 1.2, 0.4] },
    { id: "s2", at: [6.9, 3], size: [0.6, 1.2, 0.6], label: "3-stage check", sub: "state machine" },
    { id: "s3", at: [7.6, 3], size: [0.6, 1.2, 0.8], tone: "alert" },
    { id: "aws", at: [9.6, 2.8], size: [1.6, 1.6, 1.2], label: "AWS", sub: "alert pipeline" },
    { id: "call", at: [9.8, 6.3], size: [1.2, 1.2, 0.7], label: "Voice call", sub: "Twilio", tone: "signal", labelAt: "left" },
    { id: "report", at: [9.8, 0], size: [1.2, 1, 0.5], label: "Report", sub: "Gemini Flash", tone: "signal" },
  ],
  roads: [
    w([[0.9, 3.6], [10.4, 3.6]]),
    w([[10.4, 0.5], [10.4, 6.9]]),
  ],
  flows: [
    { path: w([[0.9, 3.6], [7.9, 3.6]]), count: 8, speed: 2.6, tone: "signal" },
    { path: w([[7.9, 3.6], [10.4, 3.6], [10.4, 6.9]]), count: 1, speed: 1.4, tone: "alert" },
    { path: w([[7.9, 3.6], [10.4, 3.6], [10.4, 0.5]]), count: 1, speed: 1.4, tone: "alert" },
  ],
  summary:
    "Camera frames stream through a pose model and a three-stage check; a confirmed fall sends an alert through AWS to a voice call and a written report.",
  readouts: [
    { value: "30+", label: "frames / second" },
    { value: "< 2 s", label: "fall to alert" },
  ],
};

const bobathon: Scene = {
  size: [11, 8],
  blocks: [
    { id: "ide", at: [0.3, 3], size: [1.3, 1.3, 0.5], label: "VS Code", sub: "developer asks" },
    { id: "mcp", at: [3.6, 2.9], size: [1.6, 1.6, 1.2], label: "MCP server", sub: "FastAPI" },
    { id: "cache", at: [7.6, 0.4], size: [1.5, 1.3, 0.7], label: "Cache", sub: "repeat questions", tone: "signal" },
    { id: "kb", at: [7.6, 4.6], size: [1.8, 1.8, 1.6], label: "Knowledge base", sub: "everything else", labelAt: "right" },
  ],
  roads: [
    w([[0.95, 3.65], [4.4, 3.65], [6.4, 3.65], [6.4, 1.05], [8.35, 1.05]]),
    w([[6.4, 3.65], [6.4, 5.5], [8.5, 5.5]]),
  ],
  flows: [
    { path: roundTrip([[0.95, 3.65], [4.4, 3.65], [6.4, 3.65], [6.4, 1.05], [8.35, 1.05]]), count: 2, speed: 1.6, tone: "signal" },
    { path: roundTrip([[0.95, 3.65], [4.4, 3.65], [6.4, 3.65], [6.4, 5.5], [8.5, 5.5]]), count: 3, speed: 1.6, tone: "ink" },
  ],
  summary:
    "Questions from VS Code reach an MCP server, which answers repeat questions from a cache and sends the rest to the knowledge base.",
  readouts: [
    { value: "40%", label: "of repeats from cache" },
    { value: "3rd / 158", label: "teams" },
  ],
};

export const scenes: Record<string, Scene> = {
  wave,
  penguin,
  sightline,
  catch: catchScene,
  bobathon,
};
