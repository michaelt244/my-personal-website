import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SignIn } from "./SignIn";
import { StatsTable, type StatsRow, visibleRows } from "./StatsTable";

describe("SignIn", () => {
  it("posts the password to the sign-in route", () => {
    const html = renderToStaticMarkup(<SignIn />);
    expect(html).toContain('action="/api/stats/login"');
    expect(html).toContain('method="post"');
    expect(html).toMatch(/<input[^>]*type="password"[^>]*name="password"|<input[^>]*name="password"[^>]*type="password"/);
    expect(html).not.toContain('role="alert"');
  });
  it("says why the last try didn't work", () => {
    expect(renderToStaticMarkup(<SignIn error="wrong" />)).toContain("That&#x27;s not it.");
    expect(renderToStaticMarkup(<SignIn error="wait" />)).toContain("Too many tries. Wait 15 minutes.");
    expect(renderToStaticMarkup(<SignIn error="off" />)).toContain("Stats aren&#x27;t set up yet.");
  });
  it("ignores reasons it doesn't know", () => {
    expect(renderToStaticMarkup(<SignIn error="<script>" />)).not.toContain('role="alert"');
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
