import { describe, expect, it } from "vitest";
import { copyText } from "./copy";

describe("copyText", () => {
  it("returns true when writeText resolves", async () => {
    expect(await copyText("a", { writeText: async () => {} })).toBe(true);
  });
  it("returns false when writeText rejects", async () => {
    expect(
      await copyText("a", { writeText: () => Promise.reject(new Error("no")) }),
    ).toBe(false);
  });
  it("returns false when clipboard is undefined", async () => {
    expect(await copyText("a", undefined)).toBe(false);
  });
});
