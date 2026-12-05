import { describe, expect, it } from "vitest";
import { projects } from "@/data/portfolio";
import { offsetPath, roundTrip, scenes } from "./scenes";

describe("scenes", () => {
  it("has a scene for every project", () => {
    for (const p of projects) expect(scenes[p.id], p.id).toBeDefined();
  });

  it("keeps every block and flow on its ground plate", () => {
    for (const [id, s] of Object.entries(scenes)) {
      const [W, D] = s.size;
      for (const b of s.blocks) {
        expect(b.at[0] + b.size[0], `${id}/${b.id}`).toBeLessThanOrEqual(W);
        expect(b.at[1] + b.size[1], `${id}/${b.id}`).toBeLessThanOrEqual(D);
        expect(Math.min(...b.at), `${id}/${b.id}`).toBeGreaterThanOrEqual(0);
      }
      for (const f of s.flows)
        for (const [x, y] of f.path) {
          expect(x).toBeGreaterThanOrEqual(0);
          expect(y).toBeGreaterThanOrEqual(0);
          expect(x).toBeLessThanOrEqual(W);
          expect(y).toBeLessThanOrEqual(D);
        }
    }
  });

  it("sends about 65% of Penguin traffic to the two sub-2B tiers", () => {
    const flows = scenes.penguin.flows;
    const small = flows.filter((f) => f.tone === "signal").reduce((a, f) => a + f.count, 0);
    const share = small / flows.reduce((a, f) => a + f.count, 0);
    expect(share).toBeGreaterThan(0.6);
    expect(share).toBeLessThan(0.7);
  });

  it("sends 40% of Bobathon traffic to the cache", () => {
    const [cache, kb] = scenes.bobathon.flows.map((f) => f.count);
    expect(cache / (cache + kb)).toBe(0.4);
  });
});

describe("lanes", () => {
  it("offsets a straight segment to its left", () => {
    expect(offsetPath([[0, 0], [4, 0]], 0.5)).toEqual([[0, 0.5, 0], [4, 0.5, 0]]);
  });

  it("mitres right-angle corners", () => {
    expect(offsetPath([[0, 0], [4, 0], [4, 4]], 1)[1]).toEqual([3, 1, 0]);
  });

  it("returns on the opposite lane", () => {
    const trip = roundTrip([[0, 0], [4, 0]], 0.5);
    expect(trip[0][1]).toBe(0.5);
    expect(trip[trip.length - 1][1]).toBe(-0.5);
  });
});
