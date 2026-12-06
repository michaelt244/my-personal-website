import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Stage } from "./Stage";

describe("Stage", () => {
  it("keeps tablist pure, opens Catch in the world, and tells the story in the facts column", () => {
    const html = renderToStaticMarkup(<Stage />);
    const tablistMatch = html.match(/<div[^>]*role="tablist"[^>]*>([\s\S]*?)<\/div>/);
    expect(tablistMatch).toBeTruthy();
    const tablistHtml = tablistMatch![1];
    expect(tablistHtml).not.toContain("All repos on GitHub");
    expect((tablistHtml.match(/role="tab"/g) ?? []).length).toBe(6);

    expect(html).toContain("All repos on GitHub");
    expect(html).toContain("1 / 6");
    // Catch leads and has an "In the world" scene, so it opens there, with the system diagram one tap away.
    expect(html).toMatch(/aria-pressed="true"[^>]*>Story<\/button><button[^>]*aria-pressed="false"[^>]*>How it works</);
    expect(html).toContain("Catch in the world:");
    // One walkthrough button at a time: in the facts column here, none under the scene.
    expect((html.match(/Walk me through it · /g) ?? []).length).toBe(1);
    expect(html).toContain("Cool projects I&#x27;ve built");
    expect(html).toContain("Why we built it");
    expect(html).not.toContain("fall to alert");
    expect(html).toContain("Next: SightLine");
  });
});
