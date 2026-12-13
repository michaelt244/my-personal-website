import type { ReactNode } from "react";
import { boxFaces, iso, points, TILE, type Vec3 } from "@/lib/iso";

/** Shared drawing pieces for the guestbook figures: shaded boxes, cylinders and outlines. */

export const DARK = "#1b1f2a";
export const edge = { stroke: "var(--edge)", strokeWidth: 1, strokeLinejoin: "round", vectorEffect: "non-scaling-stroke" } as const;

/** Mixes a hex colour toward white (amount > 0) or black (amount < 0). */
export function tint(hex: string, amount: number) {
  const to = amount > 0 ? 255 : 0;
  const k = Math.abs(amount);
  const c = [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + to * k));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

/** Perceived lightness, 0 to 1: decides whether details on a colour are drawn light or dark. */
export const lightness = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return 0.3 * r + 0.59 * g + 0.11 * b;
};

/** A detail colour that shows up on `hex`: lighter on dark colours, darker on light ones. */
export const contrast = (hex: string, amount = 0.55) => tint(hex, lightness(hex) > 0.6 ? -amount * 0.6 : amount);

// Lit like the yard's boxes: tops lightest, the front a little darker, the right side darkest.
export const shades = (color: string) => ({ top: tint(color, 0.22), front: color, side: tint(color, -0.2) });

export type Range = [number, number];

export function box(key: string, [x0, x1]: Range, [y0, y1]: Range, [z0, z1]: Range, color: string, faces?: Partial<ReturnType<typeof shades>>) {
  const f = boxFaces(x0, y0, z0, x1 - x0, y1 - y0, z1 - z0);
  const s = { ...shades(color), ...faces };
  return (
    <g key={key} {...edge}>
      <polygon points={f.left} fill={s.front} />
      <polygon points={f.right} fill={s.side} />
      <polygon points={f.top} fill={s.top} />
    </g>
  );
}

/** A flat polygon in world space, outlined. */
export const face = (key: string, pts: Vec3[], fill: string, extra: Record<string, unknown> = {}) => (
  <polygon key={key} points={points(pts)} fill={fill} {...edge} {...extra} />
);

/** A line in world space. */
export function stroke(key: string, pts: Vec3[], color: string, width = 1, extra: Record<string, unknown> = {}) {
  return <polyline key={key} points={points(pts)} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" {...extra} />;
}

// A circle of radius r on the ground projects to an upright ellipse this many px across.
export const RX = Math.SQRT2 * Math.cos(Math.PI / 6) * TILE;
export const RY = Math.SQRT2 * 0.5 * TILE;

/** Points along the near (lower) half of an ellipse, from x offset u0 to u1. */
export function nearArc(cx: number, cy: number, rx: number, ry: number, u0: number, u1: number, n = 8) {
  return Array.from({ length: n + 1 }, (_, i) => {
    const u = u0 + ((u1 - u0) * i) / n;
    return `${cx + u},${cy + ry * Math.sqrt(Math.max(0, 1 - (u / rx) ** 2))}`;
  });
}

export function cylinder(key: string, [cx, cy]: Range, [z0, z1]: Range, r: number, color: string, top?: ReactNode) {
  const b = iso([cx, cy, z0]);
  const t = iso([cx, cy, z1]);
  const rx = RX * r;
  const ry = RY * r;
  const s = shades(color);
  // The right part of the round side turns away from the light.
  const shadow = [...nearArc(b.x, b.y, rx, ry, rx * 0.3, rx), ...nearArc(t.x, t.y, rx, ry, rx * 0.3, rx).reverse()].join(" ");
  return (
    <g key={key} {...edge}>
      <path d={`M${t.x - rx} ${t.y} L${b.x - rx} ${b.y} A${rx} ${ry} 0 0 0 ${b.x + rx} ${b.y} L${t.x + rx} ${t.y} Z`} fill={s.front} />
      <polygon points={shadow} fill={s.side} stroke="none" />
      <ellipse cx={t.x} cy={t.y} rx={rx} ry={ry} fill={s.top} />
      {top}
    </g>
  );
}

/** An ellipse lying flat at height z, like a fan or a lid seen from above. */
export function flatCircle(key: string, [cx, cy]: Range, z: number, r: number, fill: string, extra: Record<string, unknown> = {}) {
  const c = iso([cx, cy, z]);
  return <ellipse key={key} cx={c.x} cy={c.y} rx={RX * r} ry={RY * r} fill={fill} {...edge} {...extra} />;
}

/** SVG path through screen points. */
export const path = (pts: { x: number; y: number }[], close = false) => `${pts.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join(" ")}${close ? " Z" : ""}`;

/**
 * Lerp across a quad given by four corners (bottom left, bottom right, top right, top left):
 * u runs left to right, v bottom to top, both 0 to 1. For printing details onto a face.
 */
export function onQuad(corners: [Vec3, Vec3, Vec3, Vec3]) {
  const [a, b, c, d] = corners.map(([x, y, z = 0]) => [x, y, z]);
  return (u: number, v: number): Vec3 => {
    const at = (i: number) => {
      const bottom = a[i] + (b[i] - a[i]) * u;
      const top = d[i] + (c[i] - d[i]) * u;
      return bottom + (top - bottom) * v;
    };
    return [at(0), at(1), at(2)];
  };
}
