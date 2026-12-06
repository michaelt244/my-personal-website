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
    // The first project has an "In the world" scene, so it opens there, with System second.
    expect(html).toMatch(/aria-pressed="true"[^>]*>Story<\/button><button[^>]*aria-pressed="false"[^>]*>How it works</);
    expect(html).toContain("Step through the code · ");
    expect(html).toContain("Cool projects I&#x27;ve built");
    expect(html).toContain("Catch in the world:");
    expect(html).not.toContain("Illustration:");
    expect(html).toContain("Why we built it");
    expect(html).toContain("1st place, AWS × INRIX Hackathon");
    expect(html).not.toContain("fall to alert");
    expect(html).toContain("Next: SightLine");
  });
});
