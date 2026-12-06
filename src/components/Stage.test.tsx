import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Stage } from "./Stage";

describe("Stage", () => {
  it("keeps tablist pure, opens Wave on its diagram, and tells the story in the facts column", () => {
    const html = renderToStaticMarkup(<Stage />);
    const tablistMatch = html.match(/<div[^>]*role="tablist"[^>]*>([\s\S]*?)<\/div>/);
    expect(tablistMatch).toBeTruthy();
    const tablistHtml = tablistMatch![1];
    expect(tablistHtml).not.toContain("All repos on GitHub");
    expect((tablistHtml.match(/role="tab"/g) ?? []).length).toBe(6);

    expect(html).toContain("All repos on GitHub");
    expect(html).toContain("1 / 6");
    // Wave leads (backend first) and has only its system diagram, so it opens there.
    expect(html).toContain("Wave: The app talks to a FastAPI server");
    // One walkthrough button at a time: under the diagram here, none in the facts column.
    expect((html.match(/Walk me through it · /g) ?? []).length).toBe(1);
    expect(html).toContain("Cool projects I&#x27;ve built");
    expect(html).toContain("Why we built it");
    expect(html).not.toContain("fall to alert");
    expect(html).toContain("Next: Penguin");
  });
});
