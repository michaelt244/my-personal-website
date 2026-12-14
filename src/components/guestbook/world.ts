import type { Entry } from "@/lib/guestbook";

/**
 * Guestbook parks: where the trees, ponds, hills and rocks are, and the spots left for
 * figures to stand on. Pure data, laid out once; the small park on the page is placed by
 * hand, the big world to explore is grown from a fixed seed so it never changes.
 */

export type Tree = { kind: "pine" | "oak"; x: number; y: number; size: number };
export type Rock = { x: number; y: number; size: number };
/** A pond; with `dock`, a fishing dock runs out into it from the near shore. */
export type Pond = { x: number; y: number; rx: number; ry: number; dock?: boolean };
/** A stepped hill or mountain; each level is inset by `step` (default 0.5) on every side. */
export type Hill = { x: number; y: number; w: number; d: number; levels: number; step?: number };
/** An office block on the edge of the park. */
export type Building = { x: number; y: number; w: number; d: number; floors: number; color: string };
/** A house with a pitched roof, its front door facing +x (toward the street). */
export type House = { x: number; y: number; w: number; d: number; wall: string; roof: string };
export type Flower = { x: number; y: number; color: string };
export type Spot = { x: number; y: number };
/** A patch of ground, from its back corner. */
export type Area = { x: number; y: number; w: number; d: number };

/** How deep the railway's strip of land is, behind the park's back edge (y = 0). */
export const RAIL_DEPTH = 1.7;

/**
 * What lies behind the park: a railway along its back edge, and land beyond with mountains on
 * it. All of it sits at negative y, behind every figure, so none of it takes a spot.
 */
export type Backdrop = {
  /** The land beyond the railway: from x = 0, `w` wide, reaching `d` further back. */
  land: { w: number; d: number };
  mountains: Hill[];
  /** Along x: where the train comes out of a tunnel, and where it runs into the hill at the far end. */
  tunnel: number;
  exit: number;
  /** A platform beside the track, from `x`, `w` long. */
  platform: { x: number; w: number };
  /** A station building just inside the park, behind the platform: from `x`, `w` long, `d` deep. */
  station?: { x: number; w: number; d: number };
  /**
   * A street the whole depth of the park, from `x`, `w` wide, coming out of a tunnel in the
   * far hill, with a bus stop at `stop` along it. Keep it right of everything else, so the
   * bus can be drawn after the park and never pass behind something it should hide.
   */
  street?: { x: number; w: number; stop: number };
};

export type World = {
  /** Ground size in world units along x and y. */
  W: number;
  D: number;
  trees: Tree[];
  rocks: Rock[];
  ponds: Pond[];
  hills: Hill[];
  buildings: Building[];
  flowers: Flower[];
  /** Places figures can stand, in the order they fill up. */
  spots: Spot[];
  backdrop?: Backdrop;
  /** Open lawn where nobody stands, so what lies behind it stays in view. */
  lawns?: Area[];
  houses?: House[];
  /** A soccer pitch marked on the grass, its length along x, with a goal at each end. */
  pitch?: Area;
};

/** A small fast seeded random number generator (mulberry32). */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FLOWER_COLORS = ["#e889b5", "#e8b13f", "#ffffff", "#e8693f", "#a98be0"];

/** True if a figure (and the gear beside it) standing at x, y would bump into scenery. */
function blocked(w: Omit<World, "spots" | "flowers">, x: number, y: number) {
  if (x < 0.8 || y < 0.8 || x > w.W - 1.6 || y > w.D - 0.8) return true;
  if (w.trees.some((t) => Math.hypot(t.x - x, t.y - y) < 0.75 * t.size + 0.75)) return true;
  if (w.rocks.some((r) => Math.hypot(r.x - x, r.y - y) < r.size + 0.6)) return true;
  if (w.ponds.some((p) => ((x - p.x) / (p.rx + 0.7)) ** 2 + ((y - p.y) / (p.ry + 0.7)) ** 2 < 1)) return true;
  const inside = (b: { x: number; y: number; w: number; d: number }) => x > b.x - 0.7 && x < b.x + b.w + 0.7 && y > b.y - 0.7 && y < b.y + b.d + 0.7;
  return w.hills.some(inside) || w.buildings.some(inside) || occupied(w).some(inside) || (w.lawns ?? []).some((l) => x > l.x && x < l.x + l.w && y > l.y && y < l.y + l.d);
}

/** The ground the backdrop's station and street, and the houses, take up inside the park. */
function occupied(w: Pick<World, "D" | "backdrop" | "houses" | "pitch">) {
  const b = w.backdrop;
  return [
    ...(w.houses ?? []),
    // The pitch and a strip round it, where the goals stand and the ball runs out.
    ...(w.pitch ? [{ x: w.pitch.x - 0.5, y: w.pitch.y - 0.3, w: w.pitch.w + 1, d: w.pitch.d + 0.6 }] : []),
    ...(b?.station ? [{ x: b.station.x, y: 0, w: b.station.w, d: b.station.d }] : []),
    ...(b?.street ? [{ x: b.street.x, y: 0, w: b.street.w, d: w.D }] : []),
  ];
}

/**
 * Lays out where figures stand. The first few spread out so a handful already looks lived
 * in; in a big world they spread only within `reach` of the middle first, so nobody ends up
 * alone in a far corner, and the rest of the world fills after.
 */
function finish(base: Omit<World, "spots" | "flowers">, center: Spot, random: () => number, flowerCount: number, reach = Infinity): World {
  const spots: Spot[] = [];
  // A loose grid, wide along x so the gear beside each figure has room.
  for (let r = 0, y = 1; y < base.D - 0.6; r++, y += 1.6) {
    for (let x = 1 + (r % 2) * 1.1; x < base.W - 1.2; x += 2.2) {
      if (!blocked(base, x, y)) spots.push({ x, y });
    }
  }
  const near = (s: Spot) => Math.hypot(s.x - center.x, (s.y - center.y) * 1.4) <= reach;
  const order = [...spreadOut(spots.filter(near), center), ...spreadOut(spots.filter((s) => !near(s)), center)];
  const flowers: Flower[] = [];
  for (let tries = 0; flowers.length < flowerCount && tries < flowerCount * 20; tries++) {
    const x = 0.3 + random() * (base.W - 0.6);
    const y = 0.3 + random() * (base.D - 0.6);
    const inPond = base.ponds.some((p) => ((x - p.x) / p.rx) ** 2 + ((y - p.y) / p.ry) ** 2 < 1.1);
    const onHill = [...base.hills, ...base.buildings, ...occupied(base)].some((h) => x > h.x - 0.1 && x < h.x + h.w + 0.1 && y > h.y - 0.1 && y < h.y + h.d + 0.1);
    if (!inPond && !onHill) flowers.push({ x, y, color: FLOWER_COLORS[Math.floor(random() * FLOWER_COLORS.length)] });
  }
  return { ...base, spots: order, flowers };
}

/**
 * Orders spots so the first few are spread across the whole park rather than huddled in the
 * middle: start nearest the centre, then always take the spot farthest from those taken.
 */
function spreadOut(spots: Spot[], center: Spot) {
  if (spots.length === 0) return spots;
  const left = [...spots];
  const first = left.reduce((best, s, i) => (Math.hypot(s.x - center.x, s.y - center.y) < Math.hypot(left[best].x - center.x, left[best].y - center.y) ? i : best), 0);
  const order = left.splice(first, 1);
  // How far each remaining spot is from the nearest spot already taken.
  const gap = left.map((s) => Math.hypot(s.x - order[0].x, s.y - order[0].y));
  while (left.length) {
    let pick = 0;
    for (let i = 1; i < left.length; i++) if (gap[i] > gap[pick]) pick = i;
    const [taken] = left.splice(pick, 1);
    gap.splice(pick, 1);
    order.push(taken);
    left.forEach((s, i) => {
      gap[i] = Math.min(gap[i], Math.hypot(s.x - taken.x, s.y - taken.y));
    });
  }
  return order;
}

/** The park on the page: a pond on the left, trees round the edge, and a railway behind with mountains beyond. */
export const PARK: World = {
  ...finish(
  {
    W: 18,
    D: 10,
    hills: [],
    buildings: [],
    // The back corner stays open lawn, so the tunnel the train comes out of is never hidden.
    lawns: [{ x: 0, y: 0, w: 4.6, d: 3.6 }],
    ponds: [{ x: 2.6, y: 7.9, rx: 1.9, ry: 1.25 }],
    trees: [
      { kind: "pine", x: 6.2, y: 0.8, size: 1 },
      { kind: "oak", x: 11.2, y: 0.8, size: 1 },
      { kind: "pine", x: 16.6, y: 0.9, size: 0.9 },
      { kind: "oak", x: 17.1, y: 5.2, size: 0.85 },
      { kind: "pine", x: 0.9, y: 5.0, size: 0.85 },
      { kind: "oak", x: 17, y: 9.2, size: 0.7 },
      { kind: "pine", x: 7.6, y: 9.3, size: 0.65 },
    ],
    rocks: [
      { x: 5.3, y: 6.6, size: 0.3 },
      { x: 13, y: 9.4, size: 0.24 },
      { x: 5.1, y: 3.9, size: 0.22 },
    ],
  },
  { x: 10, y: 5.2 },
  seeded(11),
  60,
  ),
  backdrop: {
    land: { w: 14.8, d: 3.2 },
    mountains: [
      { x: 0.2, y: -RAIL_DEPTH - 3.1, w: 3.6, d: 3, levels: 6, step: 0.26 },
      { x: 3.4, y: -RAIL_DEPTH - 3.2, w: 4.4, d: 3.1, levels: 8, step: 0.19 },
      { x: 7.6, y: -RAIL_DEPTH - 3, w: 3.2, d: 2.8, levels: 6, step: 0.22 },
      // Running up to the far hill, so the track goes into the range rather than a lone mound.
      { x: 10.8, y: -RAIL_DEPTH - 2.8, w: 3.9, d: 2.7, levels: 6, step: 0.2 },
    ],
    tunnel: 1.6,
    exit: 15.2,
    platform: { x: 7.2, w: 3.2 },
  },
};

/**
 * The world to explore: bigger, with ponds and woods scattered round, offices on a street
 * with a bus stop, and a railway and station along the back with mountains beyond.
 */
export const OPEN_WORLD: World = (() => {
  const random = seeded(2026);
  const W = 36;
  const D = 27;
  const center = { x: W / 2 - 1, y: D / 2 };
  const backdrop: Backdrop = {
    land: { w: W, d: 5.2 },
    // A range along the back, tallest in the middle.
    mountains: [
      { x: 0.2, y: -RAIL_DEPTH - 4.6, w: 4.4, d: 4.2, levels: 7, step: 0.27 },
      { x: 4.4, y: -RAIL_DEPTH - 5, w: 4.8, d: 4.6, levels: 9, step: 0.22 },
      { x: 9, y: -RAIL_DEPTH - 5.1, w: 5.6, d: 4.9, levels: 11, step: 0.2 },
      { x: 14.4, y: -RAIL_DEPTH - 4.8, w: 4.4, d: 4.4, levels: 8, step: 0.24 },
      { x: 18.6, y: -RAIL_DEPTH - 5, w: 5, d: 4.7, levels: 10, step: 0.21 },
      { x: 23.4, y: -RAIL_DEPTH - 4.4, w: 4, d: 4, levels: 7, step: 0.26 },
      { x: 27.4, y: -RAIL_DEPTH - 4, w: 3.8, d: 3.7, levels: 7, step: 0.25 },
      // Right behind the far hill, so the train and the bus tunnels run into the range.
      { x: 31.2, y: -RAIL_DEPTH - 4.6, w: 4.6, d: 4.4, levels: 8, step: 0.25 },
    ],
    tunnel: 2.2,
    exit: 32.2,
    platform: { x: 12.6, w: 7.4 },
    // At the platform's far end rather than in front of it, so the platform and the train stay in view.
    station: { x: 20.5, w: 3.2, d: 1.5 },
    street: { x: 32.8, w: 1.5, stop: 14.6 },
  };
  const hills: Hill[] = [{ x: 1, y: 17.5, w: 3.4, d: 3, levels: 3 }];
  // A few offices along the street on the east side.
  const buildings: Building[] = [
    { x: 26.4, y: 6.8, w: 2.4, d: 2.2, floors: 7, color: "#9fb4cc" },
    { x: 29.4, y: 6.4, w: 2.8, d: 2.6, floors: 11, color: "#c9d2de" },
    { x: 26.6, y: 9.8, w: 2.2, d: 1.8, floors: 4, color: "#d08a63" },
    { x: 29.8, y: 9.9, w: 2.4, d: 2, floors: 5, color: "#e9edf2" },
  ];
  const ponds: Pond[] = [
    { x: 9, y: 19, rx: 2.6, ry: 1.6, dock: true },
    { x: 27.5, y: 17, rx: 2.2, ry: 1.5 },
    { x: 13.5, y: 8.4, rx: 1.6, ry: 1.1 },
  ];
  const trees: Tree[] = [];
  const rocks: Rock[] = [];
  // A row of houses down the street from the offices, and two more behind them.
  const houses: House[] = [
    { x: 30, y: 13.3, w: 2, d: 1.7, wall: "#f3e3c3", roof: "#8a4b3c" },
    { x: 30.1, y: 15.9, w: 1.9, d: 1.8, wall: "#cfe0e8", roof: "#3a4a5c" },
    { x: 30, y: 18.6, w: 2, d: 1.7, wall: "#f2d0c4", roof: "#5b6b4a" },
    { x: 30.1, y: 21.3, w: 1.9, d: 1.7, wall: "#e9edf2", roof: "#8a4b3c" },
    { x: 30, y: 24, w: 2, d: 1.8, wall: "#dfe8cf", roof: "#3a4a5c" },
    { x: 26.6, y: 21.4, w: 2, d: 1.7, wall: "#f3e3c3", roof: "#5b6b4a" },
    { x: 26.7, y: 24.1, w: 1.9, d: 1.7, wall: "#cfe0e8", roof: "#8a4b3c" },
  ];
  // A pitch on the open lawn west of the square, for a pickup game.
  const pitch: Area = { x: 1.2, y: 8.6, w: 6.2, d: 4 };
  const taken = occupied({ D, backdrop, houses, pitch });
  const clear = (x: number, y: number, room: number) =>
    // Houses keep a garden's width clear around them, so trees never crowd a front door.
    !houses.some((h) => x > h.x - room - 0.8 && x < h.x + h.w + room + 0.8 && y > h.y - room - 0.8 && y < h.y + h.d + room + 0.8) &&
    ![...hills, ...buildings, ...taken].some((h) => x > h.x - room && x < h.x + h.w + room && y > h.y - room && y < h.y + h.d + room) &&
    // Nothing stands right of the street: the bus is drawn over everything to its left.
    x < backdrop.street!.x - room &&
    !ponds.some((p) => ((x - p.x) / (p.rx + room)) ** 2 + ((y - p.y) / (p.ry + room)) ** 2 < 1) &&
    !trees.some((t) => Math.hypot(t.x - x, t.y - y) < 1.1) &&
    // An open square in the middle, where the newest visitors gather.
    Math.hypot(x - center.x, (y - center.y) * 1.4) > 6.5;
  // Woods: trees in a few clumps, plus some on their own.
  const clumps = [
    { x: 6, y: 5, n: 8 },
    { x: 23, y: 4, n: 6 },
    { x: 23, y: 24.5, n: 6 },
    { x: 17, y: 22, n: 5 },
  ];
  for (const c of clumps) {
    for (let i = 0, tries = 0; i < c.n && tries < 60; tries++) {
      const x = c.x + (random() - 0.5) * 5;
      const y = c.y + (random() - 0.5) * 4;
      if (x < 0.6 || y < 0.6 || x > W - 0.6 || y > D - 0.6 || !clear(x, y, 0.6)) continue;
      trees.push({ kind: random() < 0.55 ? "pine" : "oak", x, y, size: 0.75 + random() * 0.45 });
      i++;
    }
  }
  for (let i = 0, tries = 0; i < 14 && tries < 400; tries++) {
    const x = 0.8 + random() * (W - 1.6);
    const y = 0.8 + random() * (D - 1.6);
    if (!clear(x, y, 0.8)) continue;
    trees.push({ kind: random() < 0.5 ? "pine" : "oak", x, y, size: 0.7 + random() * 0.4 });
    i++;
  }
  for (let i = 0, tries = 0; i < 16 && tries < 400; tries++) {
    const x = 0.8 + random() * (W - 1.6);
    const y = 0.8 + random() * (D - 1.6);
    if (!clear(x, y, 0.5)) continue;
    rocks.push({ x, y, size: 0.18 + random() * 0.16 });
    i++;
  }
  return { ...finish({ W, D, hills, buildings, ponds, trees, rocks, backdrop, houses, pitch }, center, random, 160, 10), backdrop, houses, pitch };
})();

/**
 * Which spot each figure stands on. Figures keep their spots; a newcomer takes the free spot
 * nearest the middle, and once the park is full the oldest figure leaves to make room.
 */
export function assignSpots(previous: Map<number, number>, entries: Entry[], count: number) {
  const shown = entries.slice(0, count);
  const next = new Map<number, number>();
  for (const { id } of shown) {
    const spot = previous.get(id);
    if (spot !== undefined && spot < count) next.set(id, spot);
  }
  const used = new Set(next.values());
  let free = 0;
  for (const { id } of shown) {
    if (next.has(id)) continue;
    while (used.has(free)) free++;
    next.set(id, free);
    used.add(free);
  }
  return next;
}
