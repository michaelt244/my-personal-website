import { describe, expect, it } from "vitest";
import { GLYPHS, decodeMs, randomGlyph, settledCount } from "./scramble";

describe("scramble", () => {
  it("picks glyphs only from the glyph set", () => {
    expect(randomGlyph(() => 0)).toBe(GLYPHS[0]);
    expect(randomGlyph(() => 0.9999)).toBe(GLYPHS[GLYPHS.length - 1]);
  });
  it("settles letters from the left and never past the end", () => {
    expect(settledCount(10, 0)).toBe(0);
    expect(settledCount(10, 0.55)).toBe(5);
    expect(settledCount(10, 1)).toBe(10);
    expect(settledCount(10, 3)).toBe(10);
    expect(settledCount(10, -1)).toBe(0);
  });
  it("gives longer text more time, up to a limit", () => {
    expect(decodeMs(16)).toBeLessThan(decodeMs(24));
    expect(decodeMs(500)).toBe(1100);
  });
});
