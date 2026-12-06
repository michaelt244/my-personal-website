import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { TABS } from "./Offline";

describe("offline.md tabs", () => {
  it("every photo exists in public/ and has alt text", () => {
    for (const tab of TABS) {
      expect(tab.photos.length).toBeGreaterThan(0);
      for (const p of tab.photos) {
        expect(existsSync(join(process.cwd(), "public", p.src)), p.src).toBe(true);
        expect(p.alt.length).toBeGreaterThan(0);
      }
    }
  });

  it("tab names are unique", () => {
    const names = TABS.map((t) => t.name);
    expect(new Set(names).size).toBe(names.length);
  });
});
