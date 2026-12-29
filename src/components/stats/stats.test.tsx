import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SignIn, signInMessage } from "./SignIn";
import { StatsTable, type StatsRow, visibleRows } from "./StatsTable";

describe("SignIn", () => {
  it("asks for the password without putting it in a URL", () => {
    const html = renderToStaticMarkup(<SignIn />);
    expect(html).toMatch(/<input[^>]*type="password"[^>]*name="password"|<input[^>]*name="password"[^>]*type="password"/);
    // Even before the page's script loads, a submit posts the body: never ?password=... in the URL.
    expect(html).toContain('method="post"');
    expect(html).toContain('action="/api/stats/login"');
    expect(html).not.toContain('role="alert"');
  });
  it("has a trap field that people never see or reach", () => {
    const html = renderToStaticMarkup(<SignIn />);
    const trap = html.match(/<input[^>]*name="website"[^>]*>/)?.[0] ?? "";
    expect(trap).toContain('tabindex="-1"');
    expect(trap.toLowerCase()).toContain('autocomplete="off"');
    expect(html).toMatch(/aria-hidden="true"[^>]*>[^]*name="website"/);
  });
});

describe("signInMessage", () => {
  it("says why the last try didn't work", () => {
    expect(signInMessage("wrong")).toBe("That's not it.");
    expect(signInMessage("wait")).toBe("Too many tries. Wait 15 minutes.");
    expect(signInMessage("off")).toBe("Stats aren't set up yet.");
    expect(signInMessage("denied")).toBe("That didn't go through. Try again from this page.");
  });
  it("falls back for anything else", () => {
    expect(signInMessage("<script>")).toBe("Something went wrong. Try again.");
  });
});

const row = (overrides: Partial<StatsRow>): StatsRow => ({
  id: "a",
  createdAt: "2026-12-28T20:14:00.000Z",
  referrerHost: null,
  tag: null,
  city: null,
  region: null,
  country: null,
  networkName: null,
  networkKind: "unknown",
  device: "desktop",
  events: [],
  ...overrides,
});

const ROWS: StatsRow[] = [
  row({ id: "a", tag: "amazon", city: "Seattle", region: "WA", country: "US", networkName: "Amazon.com, Inc.", networkKind: "company", events: ["resume", "linkedin"] }),
  row({ id: "b", referrerHost: "linkedin.com", city: "Austin", region: "TX", country: "US", networkName: "Comcast Cable Communications, LLC", networkKind: "isp", device: "mobile" }),
  row({ id: "c" }),
];

describe("StatsTable", () => {
  it("shows each visit's time in Pacific, place, network, source, device and clicks", () => {
    const html = renderToStaticMarkup(<StatsTable rows={ROWS} />);
    expect(html).toContain("Dec 28, 2026, 12:14 PM");
    expect(html).toContain("Seattle, WA, US");
    expect(html).toMatch(/<strong[^>]*>Amazon\.com, Inc\.<\/strong>/);
    expect(html).toContain("?r=amazon");
    expect(html).toContain("resume, linkedin");
    expect(html).toContain("Comcast Cable Communications, LLC");
    expect(html).toContain("home/mobile");
    expect(html).toContain("linkedin.com");
    expect(html).toContain("mobile");
    expect(html).toContain("Unknown");
    expect(html).toContain("Direct");
    expect(html).toContain("Companies only");
  });
  it("says so when there are no visits yet", () => {
    expect(renderToStaticMarkup(<StatsTable rows={[]} />)).toContain("No visits yet.");
  });
});

describe("visibleRows", () => {
  it("keeps every row, or only company networks", () => {
    expect(visibleRows(ROWS, false).map((r) => r.id)).toEqual(["a", "b", "c"]);
    expect(visibleRows(ROWS, true).map((r) => r.id)).toEqual(["a"]);
  });
});
