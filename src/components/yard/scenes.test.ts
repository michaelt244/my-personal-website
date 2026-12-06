import { describe, expect, it } from "vitest";
import { projects } from "@/data/portfolio";
import { offsetPath, roundTrip, scenes, stepRoads } from "./scenes";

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

  it("sends about 65% of Penguin traffic to the single sub-2B casual path", () => {
    const sub2B = scenes.penguin.blocks.filter((b) => b.tone === "signal");
    expect(sub2B.map((b) => b.id)).toEqual(["casual"]);
    const flows = scenes.penguin.flows;
    const small = flows.filter((f) => f.tone === "signal").reduce((a, f) => a + f.count, 0);
    const share = small / flows.reduce((a, f) => a + f.count, 0);
    expect(share).toBeGreaterThan(0.6);
    expect(share).toBeLessThan(0.7);
  });

  it("places SightLine Dedupe after Vision model", () => {
    const byId = Object.fromEntries(scenes.sightline.blocks.map((b) => [b.id, b]));
    expect(byId.vision.at[0]).toBeLessThan(byId.filter.at[0]);
  });

  it("sends 40% of Bobathon traffic to the cache", () => {
    const [cache, kb] = scenes.bobathon.flows.map((f) => f.count);
    expect(cache / (cache + kb)).toBe(0.4);
  });

  it("validates walkthrough steps, focus ids, road indices, and public code rules", () => {
    for (const [id, s] of Object.entries(scenes)) {
      const blockIds = new Set([...s.blocks.map((b) => b.id), ...(s.zones ?? []).map((z) => z.id)]);
      expect(s.steps.length, `${id} steps`).toBeGreaterThanOrEqual(4);
      // Wave covers its whole stack, so it gets a longer tour.
      expect(s.steps.length, `${id} steps`).toBeLessThanOrEqual(id === "wave" ? 7 : 5);

      for (const step of s.steps) {
        expect(step.focus.length, `${id}/${step.title}`).toBeGreaterThan(0);
        for (const fid of step.focus) {
          expect(blockIds.has(fid), `${id}: unknown focus '${fid}'`).toBe(true);
        }
        for (const r of stepRoads(step)) {
          expect(r, `${id}/${step.title}`).toBeGreaterThanOrEqual(0);
          expect(r, `${id}/${step.title}`).toBeLessThan(s.roads.length);
        }
        if (id === "wave" || id === "bobathon") {
          expect(step.code, `${id} must have no public code`).toBeUndefined();
        } else {
          expect(step.code, `${id}/${step.title} missing code`).toBeDefined();
          expect(step.code?.text.split("\n").length).toBeGreaterThanOrEqual(4);
        }
      }
    }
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
