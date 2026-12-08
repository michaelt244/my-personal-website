import { describe, expect, it } from "vitest";
import { blockGrid, MAX_BLOCKS } from "./shatter";

describe("blockGrid", () => {
  it("keeps big windows under the block cap", () => {
    for (const [w, h] of [[1200, 520], [360, 900], [1440, 1400]]) {
      const { cols, rows } = blockGrid(w, h);
      expect(cols * rows).toBeLessThanOrEqual(MAX_BLOCKS * 1.1);
    }
  });

  it("uses small blocks for small windows", () => {
    expect(blockGrid(300, 120).size).toBe(7);
  });
});
