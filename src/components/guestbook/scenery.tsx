import type { ReactNode } from "react";
import { iso, points, type Vec3 } from "@/lib/iso";
import { box, edge } from "./draw";
import { type Area, type Building, type Hill, type House, type Pond, RAIL_DEPTH, type Rock, type Tree, type World } from "./world";

/** The park's ground and the things standing on it, coloured by the theme's CSS variables. */

const leaf = { top: "var(--leaf-top)", front: "var(--leaf)", side: "var(--leaf-side)" };
const trunk = { top: "var(--trunk)", front: "var(--trunk)", side: "var(--trunk-side)" };
const rock = { top: "var(--rock-top)", front: "var(--rock)", side: "var(--rock-side)" };
const line = { stroke: "var(--grass-line)", strokeWidth: 1, vectorEffect: "non-scaling-stroke" } as const;

const around = (cx: number, cy: number, rx: number, ry: number, z = 0, n = 28): Vec3[] =>
  Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * Math.PI * 2) * rx, cy + Math.sin((i / n) * Math.PI * 2) * ry, z]);

/**
 * The land as one piece: the park, and behind it the railway's strip and the ground the
 * mountains stand on, which may stop short of the park's full width. Drawn as a single outline
 * so no seam runs between the park and the track.
 */
function land(world: World) {
  const { W, D, backdrop: b } = world;
  const back = b ? -RAIL_DEPTH - b.land.d : 0;
  const notch = b && b.land.w < W;
  const outline: Vec3[] = notch ? [[0, back], [b.land.w, back], [b.land.w, -RAIL_DEPTH], [W, -RAIL_DEPTH], [W, D], [0, D]] : [[0, back], [W, back], [W, D], [0, D]];
  const side = (x: number, y0: number, y1: number) => points([[x, y0, 0], [x, y1, 0], [x, y1, -0.4], [x, y0, -0.4]]);
  return {
    top: points(outline),
    front: points([[0, D, 0], [W, D, 0], [W, D, -0.4], [0, D, -0.4]]),
    right: [side(W, notch ? -RAIL_DEPTH : back, D), ...(notch ? [side(b.land.w, back, -RAIL_DEPTH)] : [])],
    /** Where the grid starts: under the track too, so the park runs on into the railway's strip. */
    from: b ? -RAIL_DEPTH : 0,
  };
}

/** The grass plate, its faint grid, flowers and ponds: everything flat, drawn first. */
export function Ground({ world }: { world: World }) {
  const ground = land(world);
  return (
    <g aria-hidden strokeLinejoin="round">
      <polygon points={ground.front} fill="var(--grass-left)" {...edge} />
      {ground.right.map((p, i) => (
        <polygon key={`side${i}`} points={p} fill="var(--grass-right)" {...edge} />
      ))}
      <polygon points={ground.top} fill="var(--grass)" {...edge} />
      {Array.from({ length: Math.ceil(world.W) - 1 }, (_, i) => (
        <polyline key={`gx${i}`} points={points([[i + 1, ground.from], [i + 1, world.D]])} fill="none" {...line} />
      ))}
      {Array.from({ length: Math.ceil(world.D) - 1 }, (_, i) => (
        <polyline key={`gy${i}`} points={points([[0, i + 1], [world.W, i + 1]])} fill="none" {...line} />
      ))}
      {world.flowers.map((f, i) => {
        const p = iso([f.x, f.y]);
        return <circle key={`flower${i}`} cx={p.x} cy={p.y} r={1.3} fill={f.color} stroke="var(--edge)" strokeWidth={0.5} vectorEffect="non-scaling-stroke" />;
      })}
      {world.pitch && <Pitch pitch={world.pitch} />}
      {world.ponds.map((p, i) => (
        <PondShape key={`pond${i}`} pond={p} />
      ))}
      {world.ponds.map((p, i) => p.dock && <Dock key={`dock${i}`} pond={p} />)}
      {world.backdrop?.street && <Street street={world.backdrop.street} D={world.D} />}
    </g>
  );
}

/** The street's surface: asphalt with kerbs and a dashed line down the middle. */
function Street({ street: { x, w }, D }: { street: { x: number; w: number }; D: number }) {
  const mid = x + w / 2;
  return (
    <g>
      <polygon points={points([[x, 0], [x + w, 0], [x + w, D], [x, D]])} fill="#4a5260" {...edge} />
      <polyline points={points([[x + 0.06, 0], [x + 0.06, D]])} fill="none" stroke="#c9d2de" strokeWidth={1.2} />
      <polyline points={points([[x + w - 0.06, 0], [x + w - 0.06, D]])} fill="none" stroke="#c9d2de" strokeWidth={1.2} />
      <polyline points={points([[mid, 0.3], [mid, D]])} fill="none" stroke="#e8b13f" strokeWidth={1.4} strokeDasharray="8 7" />
    </g>
  );
}

function PondShape({ pond: p }: { pond: Pond }) {
  const pad = iso([p.x + p.rx * 0.45, p.y + p.ry * 0.2]);
  return (
    <g>
      <polygon points={points(around(p.x, p.y, p.rx + 0.12, p.ry + 0.12))} fill="var(--rock-top)" {...edge} />
      <polygon points={points(around(p.x, p.y, p.rx, p.ry))} fill="var(--water)" {...edge} />
      <polygon points={points(around(p.x - p.rx * 0.18, p.y - p.ry * 0.2, p.rx * 0.5, p.ry * 0.42))} fill="var(--water-hi)" opacity={0.7} stroke="none" />
      <polyline points={points(around(p.x + p.rx * 0.1, p.y + p.ry * 0.35, p.rx * 0.3, p.ry * 0.15, 0, 10).slice(0, 5))} fill="none" stroke="var(--water-hi)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      <ellipse cx={pad.x} cy={pad.y} rx={5} ry={2.8} fill="var(--leaf)" stroke="var(--edge)" strokeWidth={0.7} vectorEffect="non-scaling-stroke" />
      <circle cx={pad.x + 1.5} cy={pad.y - 0.8} r={1.2} fill="#e889b5" />
    </g>
  );
}

const plank = { top: "#c9a173", front: "#a37a4f", side: "#86613d" };
const post = { top: "#6b4b2e", front: "#5a3e26", side: "#47311e" };

/**
 * A fishing dock out from a pond's near shore: planks on posts, a rowboat tied alongside, a
 * bucket, and a rod leaning out over the end with its line down to a float.
 */
function Dock({ pond: p }: { pond: Pond }) {
  const x0 = p.x + p.rx * 0.18;
  const x1 = x0 + 0.6;
  const y0 = p.y + p.ry * 0.15;
  const y1 = p.y + p.ry + 0.5;
  const deck = 0.16;
  const tip = iso([x0 + 0.4, p.y - p.ry * 0.25, 1.15]);
  const float = iso([x0 + 0.1, p.y - p.ry * 0.55, 0]);
  return (
    <g>
      {[y0, (y0 + y1) / 2].flatMap((y) => [x0 + 0.04, x1 - 0.14].map((x) => box(`post${x}${y}`, [x, x + 0.1], [y, y + 0.1], [-0.05, deck], "#000000", post)))}
      {box("deck", [x0, x1], [y0, y1], [deck - 0.06, deck], "#000000", plank)}
      {[0.25, 0.5, 0.75].map((u) => (
        <polyline key={`board${u}`} points={points([[x0, y0 + (y1 - y0) * u, deck], [x1, y0 + (y1 - y0) * u, deck]])} fill="none" stroke="#86613d" strokeWidth={0.8} />
      ))}
      {/* The rowboat, tied off the dock's side, and its seat. */}
      {box("boat", [x0 - 0.75, x0 - 0.15], [y0 + 0.15, y0 + 1.25], [0, 0.18], "#000000", { top: "#e9edf2", front: "#2c6e66", side: "#1f5049" })}
      {box("boatSeat", [x0 - 0.7, x0 - 0.2], [y0 + 0.6, y0 + 0.75], [0.18, 0.2], "#000000", plank)}
      {box("bucket", [x1 - 0.24, x1 - 0.08], [y1 - 0.45, y1 - 0.29], [deck, deck + 0.18], "#9aa7b8")}
      <polyline points={points([[x0 + 0.35, y0 + 0.35, deck], [x0 + 0.4, p.y - p.ry * 0.25, 1.15]])} fill="none" stroke="#3a3f47" strokeWidth={1.4} strokeLinecap="round" />
      <path d={`M${tip.x} ${tip.y} Q${(tip.x + float.x) / 2 - 4} ${(tip.y + float.y) / 2 + 6} ${float.x} ${float.y}`} fill="none" stroke="var(--ink-2)" strokeWidth={0.6} opacity={0.8} />
      <circle cx={float.x} cy={float.y - 1} r={1.8} fill="#e8693f" stroke="var(--edge)" strokeWidth={0.5} vectorEffect="non-scaling-stroke" />
    </g>
  );
}

/** A soccer pitch on the grass: mown stripes, the white lines, and the ball on the centre spot. */
function Pitch({ pitch: f }: { pitch: Area }) {
  const x1 = f.x + f.w;
  const y1 = f.y + f.d;
  const midX = f.x + f.w / 2;
  const midY = f.y + f.d / 2;
  const white = { fill: "none", stroke: "#f7f9fb", strokeWidth: 1.4, strokeLinejoin: "round" } as const;
  const stripes = Array.from({ length: 8 }, (_, i) => f.x + (f.w / 8) * i).filter((_, i) => i % 2 === 0);
  const box18 = (x: number, dir: 1 | -1) => points([[x, midY - 1.1], [x + dir * 1.1, midY - 1.1], [x + dir * 1.1, midY + 1.1], [x, midY + 1.1]]);
  const ball = iso([midX, midY]);
  return (
    <g>
      <polygon points={points([[f.x, f.y], [x1, f.y], [x1, y1], [f.x, y1]])} fill="var(--leaf)" opacity={0.35} stroke="none" />
      {stripes.map((x) => (
        <polygon key={`stripe${x}`} points={points([[x, f.y], [x + f.w / 8, f.y], [x + f.w / 8, y1], [x, y1]])} fill="var(--leaf)" opacity={0.2} stroke="none" />
      ))}
      <polygon points={points([[f.x, f.y], [x1, f.y], [x1, y1], [f.x, y1]])} {...white} />
      <polyline points={points([[midX, f.y], [midX, y1]])} {...white} />
      <polygon points={points(around(midX, midY, 0.75, 0.75))} {...white} />
      <polyline points={box18(f.x, 1)} {...white} />
      <polyline points={box18(x1, -1)} {...white} />
      <circle cx={ball.x} cy={ball.y - 2} r={2.4} fill="#ffffff" stroke="var(--edge)" strokeWidth={0.7} vectorEffect="non-scaling-stroke" />
    </g>
  );
}

/** A goal on a pitch's end line: two posts, a crossbar and a net slanting back. */
function goal(f: Area, end: "near" | "far", key: string): ReactNode {
  const x = end === "far" ? f.x : f.x + f.w;
  const back = end === "far" ? x - 0.45 : x + 0.45;
  const midY = f.y + f.d / 2;
  const [y0, y1] = [midY - 0.55, midY + 0.55];
  const H = 0.62;
  const frame = { stroke: "#f7f9fb", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", fill: "none" } as const;
  return (
    <g key={key}>
      <polygon points={points([[x, y0, H], [x, y1, H], [back, y1, 0], [back, y0, 0]])} fill="#f7f9fb" opacity={0.28} stroke="var(--edge)" strokeWidth={0.5} vectorEffect="non-scaling-stroke" />
      <polygon points={points([[x, y1, 0], [x, y1, H], [back, y1, 0]])} fill="#f7f9fb" opacity={0.22} stroke="none" />
      <polyline points={points([[x, y0, 0], [x, y0, H], [x, y1, H], [x, y1, 0]])} {...frame} />
    </g>
  );
}

/** Something that stands up from the ground, with how near the viewer it is for drawing order. */
export type Sprite = { key: string; depth: number; node: ReactNode };

function tree(t: Tree, key: string): ReactNode {
  const s = t.size;
  // Trees stand well over a figure's head, so the park reads as a place and the figures as people in it.
  const block = (k: string, dx: number, dy: number, w: number, z0: number, z1: number) =>
    box(`${key}${k}`, [t.x + (dx - w / 2) * s, t.x + (dx + w / 2) * s], [t.y + (dy - w / 2) * s, t.y + (dy + w / 2) * s], [z0 * s, z1 * s], "#000000", leaf);
  const stem = (z1: number) => box(`${key}trunk`, [t.x - 0.1 * s, t.x + 0.1 * s], [t.y - 0.1 * s, t.y + 0.1 * s], [0, z1 * s], "#000000", trunk);
  if (t.kind === "pine") {
    return (
      <g key={key}>
        {stem(0.9)}
        {block("t1", 0, 0, 1.5, 0.7, 1.5)}
        {block("t2", 0, 0, 1.12, 1.4, 2.15)}
        {block("t3", 0, 0, 0.74, 2.05, 2.7)}
        {block("t4", 0, 0, 0.36, 2.6, 3.1)}
      </g>
    );
  }
  // An oak: a taller trunk and a lumpy crown of a few blocks.
  return (
    <g key={key}>
      {stem(1.3)}
      {block("back", -0.28, -0.2, 1.0, 1.15, 2.0)}
      {block("mid", 0, 0, 1.4, 1.05, 2.2)}
      {block("side", 0.38, -0.3, 0.7, 1.5, 2.35)}
      {block("top", 0.12, 0.12, 0.85, 2.0, 2.75)}
    </g>
  );
}

export function hill(h: Hill, key: string): ReactNode {
  // Each step is inset from the one below; stop once a step would be too small to stand.
  const step = h.step ?? 0.5;
  const fits = Array.from({ length: h.levels }, (_, i) => i).filter((i) => Math.min(h.w, h.d) - i * step * 2 >= 0.6);
  // Tall mountains are snowy on their top two steps.
  const snowline = fits.length - (fits.length >= 6 ? 2 : 1);
  const tiers: ReactNode[] = [];
  // Grass on the lower slopes, bare rock above, snow at the top.
  const treeline = Math.ceil(fits.length * 0.4);
  // Steps are uneven, so a range looks craggy rather than stacked: each step leans a little.
  const seed = h.x * 1.7 + h.y;
  for (const i of fits) {
    const lean = i === 0 ? 0 : 0.4 * Math.sin(seed + i * 2.1);
    const tilt = i === 0 ? 0 : 0.4 * Math.cos(seed + i * 1.3);
    const peak = i >= snowline && fits.length >= 3;
    const top = peak ? "var(--snow)" : i >= treeline && fits.length >= 5 ? "var(--rock-top)" : "var(--grass)";
    tiers.push(
      box(
        `${key}${i}`,
        [h.x + i * step * (1 + lean), h.x + h.w - i * step * (1 - lean)],
        [h.y + i * step * (1 + tilt), h.y + h.d - i * step * (1 - tilt)],
        [i * 0.75, (i + 1) * 0.75],
        "#000000",
        { top, front: "var(--rock)", side: "var(--rock-side)" },
      ),
    );
  }
  return <g key={key}>{tiers}</g>;
}

const FLOOR = 0.45;

/** An office block: bands of windows on both faces, a door, and plant on the roof. */
function office(b: Building, key: string): ReactNode {
  const top = b.floors * FLOOR;
  const x1 = b.x + b.w;
  const y1 = b.y + b.d;
  const windows: ReactNode[] = [];
  for (let f = 0; f < b.floors; f++) {
    const z0 = f * FLOOR + 0.13;
    const z1 = z0 + 0.22;
    if (f === 0) continue;
    windows.push(<polygon key={`wf${f}`} points={points([[b.x + 0.12, y1, z0], [x1 - 0.12, y1, z0], [x1 - 0.12, y1, z1], [b.x + 0.12, y1, z1]])} fill="var(--window)" stroke="none" />);
    windows.push(<polygon key={`ws${f}`} points={points([[x1, y1 - 0.12, z0], [x1, b.y + 0.12, z0], [x1, b.y + 0.12, z1], [x1, y1 - 0.12, z1]])} fill="var(--window-side)" stroke="none" />);
  }
  // Mullions split each band into panes.
  const mullions: ReactNode[] = [];
  for (let u = b.x + 0.5; u < x1 - 0.2; u += 0.4) mullions.push(<polyline key={`mf${u}`} points={points([[u, y1, FLOOR], [u, y1, top - 0.05]])} fill="none" stroke={b.color} strokeWidth={1.2} />);
  for (let v = b.y + 0.4; v < y1 - 0.2; v += 0.4) mullions.push(<polyline key={`ms${v}`} points={points([[x1, v, FLOOR], [x1, v, top - 0.05]])} fill="none" stroke={b.color} strokeWidth={1.2} />);
  const door = (b.x + x1) / 2;
  return (
    <g key={key}>
      {box(`${key}body`, [b.x, x1], [b.y, y1], [0, top], b.color)}
      {windows}
      {mullions}
      <polygon points={points([[door - 0.2, y1, 0], [door + 0.2, y1, 0], [door + 0.2, y1, 0.34], [door - 0.2, y1, 0.34]])} fill="var(--window)" {...edge} />
      {box(`${key}roof`, [b.x + 0.15, x1 - 0.15], [b.y + 0.15, y1 - 0.15], [top, top + 0.06], "#000000", { top: "var(--rock-top)", front: "var(--rock)", side: "var(--rock-side)" })}
      {box(`${key}hvac`, [b.x + 0.4, b.x + 0.9], [b.y + 0.4, b.y + 0.8], [top + 0.06, top + 0.3], "#9aa7b8")}
    </g>
  );
}

/**
 * The station building at the end of the platform: low and light, with tall windows, a door to
 * the park, a clock over it, and a teal roof that matches the platform's canopy.
 */
function stationHouse(s: { x: number; w: number; d: number }, key: string): ReactNode {
  const x1 = s.x + s.w;
  const y1 = s.d;
  const H = 1.05;
  const glass = "var(--window)";
  const door = s.x + s.w / 2;
  const windows: ReactNode[] = [];
  for (const u of [s.x + 0.35, door + 0.5]) {
    windows.push(<polygon key={`${key}w${u}`} points={points([[u, y1, 0.3], [u + 0.45, y1, 0.3], [u + 0.45, y1, 0.85], [u, y1, 0.85]])} fill={glass} {...edge} />);
  }
  const clock = iso([door, y1, 1.24]);
  return (
    <g key={key}>
      {box(`${key}body`, [s.x, x1], [0.1, y1], [0, H], "#e9edf2")}
      {box(`${key}plinth`, [s.x - 0.02, x1 + 0.02], [0.08, y1 + 0.02], [0, 0.14], "#9aa7b8")}
      {windows}
      <polygon points={points([[door - 0.25, y1, 0], [door + 0.25, y1, 0], [door + 0.25, y1, 0.9], [door - 0.25, y1, 0.9]])} fill={glass} {...edge} />
      {box(`${key}roof`, [s.x - 0.15, x1 + 0.15], [-0.05, y1 + 0.15], [H, H + 0.12], "#2c6e66")}
      {box(`${key}gable`, [door - 0.45, door + 0.45], [y1 - 0.12, y1 + 0.02], [H + 0.12, H + 0.45], "#e9edf2")}
      <ellipse cx={clock.x} cy={clock.y} rx={6} ry={7} fill="#f3f5f8" {...edge} />
      <path d={`M${clock.x} ${clock.y} v-4 M${clock.x} ${clock.y} l3.5 1.8`} stroke="#1b1f2a" strokeWidth={1.1} strokeLinecap="round" fill="none" />
    </g>
  );
}

/**
 * A house: walls, windows, a front door facing the street (+x), a pitched roof running along
 * x with its gable over the door, a chimney, and a strip of garden by the door.
 */
function house(h: House, key: string): ReactNode {
  const x1 = h.x + h.w;
  const y1 = h.y + h.d;
  const eave = 1.05;
  const ridge = eave + h.d * 0.36;
  const mid = h.y + h.d / 2;
  const glass = "var(--window)";
  const o = 0.1;
  return (
    <g key={key}>
      {box(`${key}walls`, [h.x, x1], [h.y, y1], [0, eave], h.wall)}
      {/* Windows on the side facing the viewer, a door and a window on the street end. */}
      {[0.3, 1.1].map((u) => (
        <polygon key={`${key}w${u}`} points={points([[h.x + u, y1, 0.42], [h.x + u + 0.42, y1, 0.42], [h.x + u + 0.42, y1, 0.8], [h.x + u, y1, 0.8]])} fill={glass} {...edge} />
      ))}
      <polygon points={points([[x1, mid + 0.1, 0], [x1, mid + 0.5, 0], [x1, mid + 0.5, 0.75], [x1, mid + 0.1, 0.75]])} fill={h.roof} {...edge} />
      <polygon points={points([[x1, h.y + 0.25, 0.42], [x1, mid - 0.1, 0.42], [x1, mid - 0.1, 0.8], [x1, h.y + 0.25, 0.8]])} fill={glass} {...edge} />
      {/* The roof: the far slope, the near slope, then the gable end over the door. */}
      <polygon points={points([[h.x - o, h.y - o, eave], [x1 + o, h.y - o, eave], [x1 + o, mid, ridge], [h.x - o, mid, ridge]])} fill={h.roof} {...edge} />
      {box(`${key}chimney`, [h.x + 0.35, h.x + 0.6], [h.y + 0.25, h.y + 0.5], [eave + 0.1, ridge + 0.3], "#9a5b45")}
      <polygon points={points([[h.x - o, mid, ridge], [x1 + o, mid, ridge], [x1 + o, y1 + o, eave], [h.x - o, y1 + o, eave]])} fill={h.roof} filter="brightness(1.15)" {...edge} />
      <polygon points={points([[x1, h.y, eave], [x1, y1, eave], [x1, mid, ridge]])} fill={h.wall} {...edge} />
      {/* A little garden by the door: a hedge and a few flowers. */}
      {box(`${key}hedge`, [x1 + 0.12, x1 + 0.32], [h.y + 0.1, mid - 0.05], [0, 0.28], "#000000", leaf)}
      {[0.2, 0.45, 0.7].map((u, i) => {
        const p = iso([x1 + 0.22, mid + 0.65 + u * 0.4]);
        return <circle key={`${key}f${u}`} cx={p.x} cy={p.y} r={1.6} fill={["#e889b5", "#e8b13f", "#ffffff"][i]} stroke="var(--edge)" strokeWidth={0.5} vectorEffect="non-scaling-stroke" />;
      })}
    </g>
  );
}

function stone(r: Rock, key: string): ReactNode {
  return box(key, [r.x - r.size / 2, r.x + r.size / 2], [r.y - r.size / 2, r.y + r.size / 2], [0, r.size * 0.6], "#000000", rock);
}

/** The park's standing things, to be drawn in depth order with the figures. */
export function scenerySprites(world: World): Sprite[] {
  return [
    ...world.hills.map((h, i) => ({ key: `hill${i}`, depth: h.x + h.w / 2 + h.y + h.d / 2, node: hill(h, `hill${i}`) })),
    ...world.buildings.map((b, i) => ({ key: `office${i}`, depth: b.x + b.w / 2 + b.y + b.d / 2, node: office(b, `office${i}`) })),
    ...world.trees.map((t, i) => ({ key: `tree${i}`, depth: t.x + t.y, node: tree(t, `tree${i}`) })),
    ...world.rocks.map((r, i) => ({ key: `rock${i}`, depth: r.x + r.y, node: stone(r, `rock${i}`) })),
    ...(world.houses ?? []).map((h, i) => ({ key: `house${i}`, depth: h.x + h.w / 2 + h.y + h.d / 2, node: house(h, `house${i}`) })),
    ...(world.pitch
      ? (["far", "near"] as const).map((end) => {
          const f = world.pitch!;
          return { key: `goal${end}`, depth: (end === "far" ? f.x : f.x + f.w) + f.y + f.d / 2, node: goal(f, end, `goal${end}`) };
        })
      : []),
    ...(world.backdrop?.station ? [{ key: "station", depth: world.backdrop.station.x + world.backdrop.station.w / 2 + world.backdrop.station.d / 2, node: stationHouse(world.backdrop.station, "station") }] : []),
  ];
}

/** The highest point anything in the park reaches on screen (px, at scale 1), for fitting the view. */
export function sceneryTop(world: World) {
  const back = world.backdrop;
  const tops = [
    iso([0, 0]).y,
    ...(back ? [iso([0, -RAIL_DEPTH - back.land.d]).y, ...back.mountains.map((m) => iso([m.x + m.w / 2, m.y + m.d / 2, m.levels * 0.6]).y)] : []),
    ...world.hills.map((h) => iso([h.x, h.y, h.levels * 0.75]).y),
    ...world.buildings.map((b) => iso([b.x, b.y, b.floors * FLOOR + 0.3]).y),
    ...world.trees.map((t) => iso([t.x - 0.75 * t.size, t.y - 0.75 * t.size, 3.1 * t.size]).y),
  ];
  return Math.min(...tops);
}

/** The rightmost point of the park's land on screen (px, at scale 1), for fitting the view. */
export function sceneryRight(world: World) {
  const back = world.backdrop;
  return Math.max(iso([world.W, 0]).x, ...(back ? [iso([world.W, -RAIL_DEPTH]).x, iso([back.land.w, -RAIL_DEPTH - back.land.d]).x] : []));
}
