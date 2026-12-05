import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DemoMedia } from "./DemoMedia";

describe("DemoMedia", () => {
  it("renders an image in a 16:9 box", () => {
    const html = renderToStaticMarkup(<DemoMedia media={{ type: "image", src: "/a.png", alt: "Shot" }} />);
    expect(html).toContain("aspect-video");
    expect(html).toMatch(/<img[^>]*src="\/a.png"[^>]*alt="Shot"/);
  });

  it("renders a muted, looping, inline video that never autoplays from markup", () => {
    const html = renderToStaticMarkup(
      <DemoMedia media={{ type: "video", src: "/a.mp4", alt: "Clip", poster: "/a.jpg" }} />,
    );
    expect(html).toMatch(/<video[^>]*src="\/a.mp4"/);
    expect(html).toMatch(/<video[^>]*muted/);
    expect(html).toMatch(/<video[^>]*loop/);
    expect(html).toMatch(/preload="none"/);
    expect(html).toMatch(/poster="\/a.jpg"/);
    expect(html).not.toMatch(/autoplay/i);
  });
});
