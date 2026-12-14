import { describe, expect, it } from "vitest";
import { DEFAULT_FIGURE, type Entry } from "@/lib/guestbook";
import { assignSpots, OPEN_WORLD, PARK, RAIL_DEPTH } from "./world";

const entry = (id: number): Entry => ({ id, name: `n${id}`, message: "hi", figure: DEFAULT_FIGURE, createdAt: "" });

describe("assignSpots", () => {
  it("fills spots from the first, newest first", () => {
    expect([...assignSpots(new Map(), [entry(3), entry(2), entry(1)], 5)]).toEqual([[3, 0], [2, 1], [1, 2]]);
  });
  it("keeps everyone where they stand when someone new arrives", () => {
    const before = assignSpots(new Map(), [entry(2), entry(1)], 5);
    const after = assignSpots(before, [entry(3), entry(2), entry(1)], 5);
    expect(after.get(2)).toBe(before.get(2));
    expect(after.get(1)).toBe(before.get(1));
    expect(after.get(3)).toBe(2);
  });
  it("gives the oldest figure's spot to the newcomer when the park is full", () => {
    const before = assignSpots(new Map(), [entry(2), entry(1)], 2);
    const after = assignSpots(before, [entry(3), entry(2), entry(1)], 2);
    expect(after.has(1)).toBe(false);
    expect(after.get(3)).toBe(before.get(1));
  });
});

describe("worlds", () => {
  it("leave room for the page's park and for a big crowd in the open world", () => {
    expect(PARK.spots.length).toBeGreaterThanOrEqual(16);
    expect(OPEN_WORLD.spots.length).toBeGreaterThanOrEqual(100);
  });
  it("never put a figure in a pond, on a hill or in a tree", () => {
    for (const world of [PARK, OPEN_WORLD]) {
      for (const s of world.spots) {
        expect(world.ponds.every((p) => ((s.x - p.x) / p.rx) ** 2 + ((s.y - p.y) / p.ry) ** 2 > 1)).toBe(true);
        expect(world.hills.every((h) => s.x < h.x || s.x > h.x + h.w || s.y < h.y || s.y > h.y + h.d)).toBe(true);
        expect(world.trees.every((t) => Math.hypot(t.x - s.x, t.y - s.y) > 0.6)).toBe(true);
      }
    }
  });
});

describe("the park's backdrop", () => {
  const back = PARK.backdrop!;
  it("stays behind the park, so it never covers a figure", () => {
    for (const m of back.mountains) {
      expect(m.y + m.d).toBeLessThanOrEqual(-RAIL_DEPTH);
      expect(m.y).toBeGreaterThanOrEqual(-RAIL_DEPTH - back.land.d);
      expect(m.x + m.w).toBeLessThanOrEqual(back.land.w);
    }
  });
  it("lays the track out in order: tunnel, platform, far hill", () => {
    expect(back.tunnel).toBeGreaterThan(0);
    expect(back.platform.x).toBeGreaterThan(back.tunnel);
    expect(back.platform.x + back.platform.w).toBeLessThan(back.exit);
    expect(back.exit).toBeLessThan(PARK.W);
  });
});
