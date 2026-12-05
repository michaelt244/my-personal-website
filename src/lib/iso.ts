/**
 * Isometric projection for the yard scenes. World units: x runs to the
 * lower right of the screen, y to the lower left, z straight up.
 */
export const TILE = 34; // screen px per world unit along each ground axis
const COS = Math.cos(Math.PI / 6);
const SIN = 0.5;
const RISE = 0.82; // screen px per world unit of height, relative to TILE

export type Vec3 = [x: number, y: number, z?: number];
export type Pt = { x: number; y: number };

export function iso([x, y, z = 0]: Vec3): Pt {
  return { x: round((x - y) * COS * TILE), y: round(((x + y) * SIN - z * RISE) * TILE) };
}

function round(n: number) {
  return Math.round(n * 100) / 100;
}

export function points(vs: Vec3[]): string {
  return vs.map((v) => {
    const p = iso(v);
    return `${p.x},${p.y}`;
  }).join(" ");
}

/** The three visible faces of a box: top, the +y face (lower left), the +x face (lower right). */
export function boxFaces(x: number, y: number, z: number, w: number, d: number, h: number) {
  const t = z + h;
  return {
    top: points([[x, y, t], [x + w, y, t], [x + w, y + d, t], [x, y + d, t]]),
    left: points([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, t], [x, y + d, t]]),
    right: points([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, t], [x + w, y, t]]),
  };
}

/** Length of a ground polyline in world units. */
export function pathLength(vs: Vec3[]): number {
  let total = 0;
  for (let i = 1; i < vs.length; i++) total += dist(vs[i - 1], vs[i]);
  return total;
}

function dist(a: Vec3, b: Vec3) {
  return Math.hypot(b[0] - a[0], b[1] - a[1], (b[2] ?? 0) - (a[2] ?? 0));
}

/** World position at fraction t (wrapped into [0, 1)) along a polyline. */
export function along(vs: Vec3[], t: number): Vec3 {
  const f = ((t % 1) + 1) % 1;
  let remaining = f * pathLength(vs);
  for (let i = 1; i < vs.length; i++) {
    const seg = dist(vs[i - 1], vs[i]);
    if (remaining <= seg || i === vs.length - 1) {
      const k = seg === 0 ? 0 : Math.min(remaining / seg, 1);
      const [ax, ay, az = 0] = vs[i - 1];
      const [bx, by, bz = 0] = vs[i];
      return [ax + (bx - ax) * k, ay + (by - ay) * k, az + (bz - az) * k];
    }
    remaining -= seg;
  }
  return vs[0];
}

/** SVG path data for a ground polyline. */
export function pathData(vs: Vec3[]): string {
  return vs.map((v, i) => {
    const p = iso(v);
    return `${i === 0 ? "M" : "L"}${p.x} ${p.y}`;
  }).join(" ");
}
