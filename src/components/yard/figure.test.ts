import { describe, expect, it } from "vitest";
import type { Vec3 } from "@/lib/iso";
import { figure } from "./figure";

const z = (v: Vec3) => v[2] ?? 0;

describe("figure", () => {
  it("stands with the head about 1.6 up and the feet on the ground", () => {
    const f = figure({ at: [2, 3], angle: 0, walk: 0 });
    expect(z(f.head)).toBeCloseTo(1.56, 2);
    const feet = f.limbs.filter((l) => l.part === "leg").map((l) => l.pts[l.pts.length - 1]);
    for (const p of feet) expect(z(p)).toBeLessThan(0.1);
  });

  it("lies flat at 90°, head along the facing direction", () => {
    const f = figure({ at: [2, 3], angle: 90, walk: 0, facing: [0, -1] });
    expect(z(f.head)).toBeLessThan(0.3);
    expect(f.head[1]).toBeLessThan(3 - 1.4);
    for (const l of f.limbs) for (const p of l.pts) expect(z(p)).toBeGreaterThanOrEqual(0);
  });

  it("holds the cane to the ground ahead, and only when asked", () => {
    expect(figure({ at: [0, 0], angle: 0, walk: 0 }).caneTip).toBeUndefined();
    const tip = figure({ at: [0, 0], angle: 0, walk: 1, cane: true }).caneTip!;
    expect(tip[1][0]).toBeGreaterThan(0.8);
    expect(z(tip[1])).toBeLessThan(0.1);
  });
});
