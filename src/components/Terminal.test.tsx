import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Terminal } from "./Terminal";

describe("Terminal", () => {
  it("names the window and its close button for assistive tech", () => {
    const html = renderToStaticMarkup(
      <Terminal title="michaelt244: ~" name="about" closedNote="whoami">
        hi
      </Terminal>,
    );
    expect(html).toContain('aria-label="Close the about window"');
    expect(html).toContain('role="group" aria-label="about window"');
    expect(html).toContain('role="status"');
    // The note only shows once the window is closed.
    expect(html).not.toContain("[Process completed]");
  });
});
