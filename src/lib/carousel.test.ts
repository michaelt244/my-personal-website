import { describe, expect, it } from "vitest";
import { wrapIndex } from "./carousel";

describe("wrapIndex", () => {
  it("wraps -1 to the last slide", () => {
    expect(wrapIndex(-1, 6)).toBe(5);
  });
  it("wraps n back to 0", () => {
    expect(wrapIndex(6, 6)).toBe(0);
  });
  it("leaves in-range indexes unchanged", () => {
    expect(wrapIndex(2, 6)).toBe(2);
  });
  it("wraps values more than one lap away", () => {
    expect(wrapIndex(-7, 6)).toBe(5);
    expect(wrapIndex(13, 6)).toBe(1);
  });
});
