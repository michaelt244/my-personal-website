import type { ReactNode } from "react";
import { boxFaces, iso, points, type Vec3 } from "@/lib/iso";
import { box, edge } from "./draw";
import { type Building, type Hill, type Pond, RAIL_DEPTH, type Rock, type Tree, type World } from "./world";

/** The park's ground and the things standing on it, coloured by the theme's CSS variables. */

const leaf = { top: "var(--leaf-top)", front: "var(--leaf)", side: "var(--leaf-side)" };
const trunk = { top: "var(--trunk)", front: "var(--trunk)", side: "var(--trunk-side)" };
const rock = { top: "var(--rock-top)", front: "var(--rock)", side: "var(--rock-side)" };
const line = { stroke: "var(--grass-line)", strokeWidth: 1, vectorEffect: "non-scaling-stroke" } as const;

const around = (cx: number, cy: number, rx: number, ry: number, z = 0, n = 28): Vec3[] =>
  Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * Math.PI * 2) * rx, cy + Math.sin((i / n) * Math.PI * 2) * ry, z]);

/** The land behind the park, if it has a backdrop: the railway's strip and the ground beyond it. */
function backdropPlates(world: World) {
  const b = world.backdrop;
  if (!b) return [];
  return [boxFaces(0, -RAIL_DEPTH - b.land.d, -0.4, b.land.w, b.land.d, 0.4), boxFaces(0, -RAIL_DEPTH, -0.4, world.W, RAIL_DEPTH, 0.4)];
}

/** The grass plate, its faint grid, flowers and ponds: everything flat, drawn first. */
export function Ground({ world }: { world: World }) {
  const plate = boxFaces(0, 0, -0.4, world.W, world.D, 0.4);
  return (
    <g aria-hidden strokeLinejoin="round">
      {backdropPlates(world).map((p, i) => (
        <g key={`backPlate${i}`}>
          <polygon points={p.right} fill="var(--grass-right)" {...edge} />
          <polygon points={p.top} fill="var(--grass)" {...edge} />
        </g>
      ))}
      <polygon points={plate.left} fill="var(--grass-left)" {...edge} />
      <polygon points={plate.right} fill="var(--grass-right)" {...edge} />
      <polygon points={plate.top} fill="var(--grass)" {...edge} />
      {Array.from({ length: Math.ceil(world.W) - 1 }, (_, i) => (
        <polyline key={`gx${i}`} points={points([[i + 1, 0], [i + 1, world.D]])} fill="none" {...line} />
      ))}
      {Array.from({ length: Math.ceil(world.D) - 1 }, (_, i) => (
        <polyline key={`gy${i}`} points={points([[0, i + 1], [world.W, i + 1]])} fill="none" {...line} />
      ))}
      {world.flowers.map((f, i) => {
        const p = iso([f.x, f.y]);
        return <circle key={`flower${i}`} cx={p.x} cy={p.y} r={1.3} fill={f.color} stroke="var(--edge)" strokeWidth={0.5} vectorEffect="non-scaling-stroke" />;
      })}
      {world.ponds.map((p, i) => (
        <PondShape key={`pond${i}`} pond={p} />
      ))}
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
 * The station building behind the platform: brick with tall windows, a door to the park, a
 * clock over it, and a pitched roof drawn as two stepped slabs.
 */
function stationHouse(s: { x: number; w: number; d: number }, key: string): ReactNode {
  const x1 = s.x + s.w;
  const y1 = s.d;
  const H = 1.6;
  const brick = "#b8664a";
  const glass = "var(--window)";
  const windows: ReactNode[] = [];
  for (let u = s.x + 0.45; u < x1 - 0.5; u += 0.75) {
    if (Math.abs(u + 0.15 - (s.x + s.w / 2)) < 0.5) continue;
    windows.push(<polygon key={`${key}w${u}`} points={points([[u, y1, 0.35], [u + 0.32, y1, 0.35], [u + 0.32, y1, 1.15], [u, y1, 1.15]])} fill={glass} {...edge} />);
  }
  const door = s.x + s.w / 2;
  const clock = iso([door, y1, 1.38]);
  return (
    <g key={key}>
      {box(`${key}body`, [s.x, x1], [0.1, y1], [0, H], brick)}
      {windows}
      <polygon points={points([[door - 0.28, y1, 0], [door + 0.28, y1, 0], [door + 0.28, y1, 1.1], [door - 0.28, y1, 1.1]])} fill={glass} {...edge} />
      <ellipse cx={clock.x} cy={clock.y} rx={7} ry={8} fill="#f3f5f8" {...edge} />
      <path d={`M${clock.x} ${clock.y} v-5 M${clock.x} ${clock.y} l4 2`} stroke="#1b1f2a" strokeWidth={1.2} strokeLinecap="round" fill="none" />
      {box(`${key}eave`, [s.x - 0.12, x1 + 0.12], [0, y1 + 0.14], [H, H + 0.14], "#3a4a5c")}
      {box(`${key}roof`, [s.x + 0.2, x1 - 0.2], [0.25, y1 - 0.2], [H + 0.14, H + 0.5], "#3a4a5c")}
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
