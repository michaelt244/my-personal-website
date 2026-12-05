import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ProjectMedia } from "./ProjectMedia";

const base = {
  title: "Demo",
  tint: "indigo" as const,
  terminal: { path: "~/demo", lines: ["$ ls"] },
};

describe("ProjectMedia", () => {
  it("renders a tinted 16:9 placeholder when there is no media", () => {
    const html = renderToStaticMarkup(<ProjectMedia {...base} />);
    expect(html).toContain("aspect-video");
    expect(html).toContain("from-indigo-100");
    expect(html).toContain('data-placeholder="Demo"');
    expect(html).not.toContain("<img");
    expect(html).not.toContain("<video");
  });

  it("renders an image inside the same 16:9 box", () => {
    const html = renderToStaticMarkup(
      <ProjectMedia {...base} media={{ type: "image", src: "/a.png", alt: "Shot" }} />,
    );
    expect(html).toContain("aspect-video");
    expect(html).toMatch(/<img[^>]*src="\/a.png"[^>]*alt="Shot"/);
    expect(html).not.toContain("data-placeholder");
  });

  it("renders a muted, looping, inline video", () => {
    const html = renderToStaticMarkup(
      <ProjectMedia {...base} media={{ type: "video", src: "/a.mp4", alt: "Clip" }} />,
    );
    expect(html).toContain("aspect-video");
    expect(html).toMatch(/<video[^>]*src="\/a.mp4"/);
    expect(html).toMatch(/<video[^>]*muted/);
    expect(html).toMatch(/<video[^>]*loop/);
    expect(html).toMatch(/<video[^>]*playsInline|<video[^>]*playsinline/i);
  });

  it("overlays the badge with award (amber) vs metric (cobalt) styling", () => {
    const award = renderToStaticMarkup(
      <ProjectMedia {...base} badge={{ label: "1st", kind: "award" }} />,
    );
    const metric = renderToStaticMarkup(
      <ProjectMedia {...base} badge={{ label: "10K", kind: "metric" }} />,
    );
    expect(award).toContain("bg-amber-pill");
    expect(metric).toContain("bg-cobalt");
  });
});
