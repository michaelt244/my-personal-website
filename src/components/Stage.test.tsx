import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Stage } from "./Stage";

describe("Stage", () => {
  it("keeps tablist pure, shows progress + flip arrows, and renders readouts in the facts column", () => {
    const html = renderToStaticMarkup(<Stage />);
    const tablistMatch = html.match(/<div[^>]*role="tablist"[^>]*>([\s\S]*?)<\/div>/);
    expect(tablistMatch).toBeTruthy();
    const tablistHtml = tablistMatch![1];
    expect(tablistHtml).not.toContain("All repos on GitHub");
    expect((tablistHtml.match(/role="tab"/g) ?? []).length).toBe(5);

    expect(html).toContain("All repos on GitHub");
    expect(html).toContain("1 / 5");
    expect(html).toContain("Previous project:");
    expect(html).toContain("Next project:");
    expect(html).toContain("Walk me through it");
    expect(html).toContain("400 → 60 ms");
  });
});
