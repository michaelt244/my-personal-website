import { describe, expect, it } from "vitest";
import {
  classifyNetwork,
  cleanTag,
  deviceOf,
  eventFor,
  formatPlace,
  formatSource,
  isBot,
  keepAnalyticsEvent,
  optedOut,
  parseBeacon,
  referrerHost,
  viewPayload,
} from "./visits";

const ID = "a1b2c3d4-e5f6";
const CHROME = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";

describe("parseBeacon", () => {
  it("reads a page view and cleans its tag", () => {
    expect(parseBeacon({ kind: "view", id: ID, path: "/", referrer: "https://linkedin.com/", tag: "Stripe" })).toEqual({
      kind: "view",
      id: ID,
      path: "/",
      referrer: "https://linkedin.com/",
      tag: "stripe",
    });
  });
  it("reads a view with no referrer or tag", () => {
    expect(parseBeacon({ kind: "view", id: ID, path: "/" })).toEqual({ kind: "view", id: ID, path: "/", referrer: null, tag: null });
  });
  it("reads a click event", () => {
    expect(parseBeacon({ kind: "event", id: ID, event: "resume" })).toEqual({ kind: "event", id: ID, event: "resume" });
  });
  it("turns away anything that isn't a well formed beacon", () => {
    for (const body of [
      null,
      "view",
      [],
      { kind: "view", id: "short", path: "/" },
      { kind: "view", id: "x".repeat(65), path: "/" },
      { kind: "view", id: "abc def ghij", path: "/" },
      { kind: "view", id: ID, path: "resume" },
      { kind: "view", id: ID, path: `/${"a".repeat(200)}` },
      { kind: "view", id: ID, path: "/", referrer: `https://x.co/${"a".repeat(500)}` },
      { kind: "event", id: ID, event: "download" },
      { kind: "click", id: ID, event: "resume" },
    ]) {
      expect(parseBeacon(body)).toBeNull();
    }
  });
});

describe("cleanTag", () => {
  it("lowercases and trims", () => {
    expect(cleanTag(" Stripe ")).toBe("stripe");
  });
  it("turns anything that isn't a letter or digit into single dashes", () => {
    expect(cleanTag("Stripe Inc<script>")).toBe("stripe-inc-script");
  });
  it("keeps at most 40 characters", () => {
    expect(cleanTag("a".repeat(60))).toHaveLength(40);
  });
  it("gives nothing for empty or symbol-only tags", () => {
    for (const raw of ["", "  ", "%%%", null, undefined]) expect(cleanTag(raw)).toBeNull();
  });
});

describe("referrerHost", () => {
  it("gives the host without www", () => {
    expect(referrerHost("https://www.linkedin.com/feed", "me.dev")).toBe("linkedin.com");
  });
  it("ignores the site's own pages", () => {
    expect(referrerHost("https://me.dev/#projects", "me.dev")).toBeNull();
  });
  it("ignores empty and broken referrers", () => {
    expect(referrerHost("", "me.dev")).toBeNull();
    expect(referrerHost(null, "me.dev")).toBeNull();
    expect(referrerHost("not a url", "me.dev")).toBeNull();
  });
  it("reads app referrers like LinkedIn's Android app", () => {
    expect(referrerHost("android-app://com.linkedin.android/", "me.dev")).toBe("com.linkedin.android");
  });
});

describe("classifyNetwork", () => {
  it("knows home and mobile internet providers", () => {
    expect(classifyNetwork({ name: "Comcast Cable Communications, LLC", domain: "comcast.com" })).toBe("isp");
    expect(classifyNetwork({ name: "T-Mobile USA, Inc.", domain: "t-mobile.com" })).toBe("isp");
  });
  it("knows clouds and VPNs", () => {
    expect(classifyNetwork({ name: "Zscaler, Inc.", domain: "zscaler.com" })).toBe("cloud");
    expect(classifyNetwork({ name: "DigitalOcean, LLC", domain: "digitalocean.com" })).toBe("cloud");
  });
  it("treats every other network as a possible company", () => {
    expect(classifyNetwork({ name: "Google LLC", domain: "google.com" })).toBe("company");
    expect(classifyNetwork({ name: "Stripe, Inc.", domain: "stripe.com" })).toBe("company");
  });
  it("falls back to the name when there's no domain", () => {
    expect(classifyNetwork({ name: "Comcast Cable Communications, LLC", domain: null })).toBe("isp");
  });
  it("says unknown when there's no network", () => {
    expect(classifyNetwork(null)).toBe("unknown");
  });
});

describe("isBot", () => {
  it("catches crawlers, scripts and missing user agents", () => {
    for (const ua of [null, "", "Googlebot/2.1", "Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/120.0.0.0", "curl/8.4", "python-requests/2.31"]) {
      expect(isBot(ua)).toBe(true);
    }
  });
  it("lets real browsers through", () => {
    expect(isBot(CHROME)).toBe(false);
    expect(isBot(IPHONE)).toBe(false);
  });
});

describe("deviceOf", () => {
  it("tells phones from computers", () => {
    expect(deviceOf(IPHONE)).toBe("mobile");
    expect(deviceOf(CHROME)).toBe("desktop");
    expect(deviceOf(null)).toBe("desktop");
  });
});

describe("eventFor", () => {
  const base = "https://me.dev";
  it("names the links worth counting", () => {
    expect(eventFor("/resume.pdf", base)).toBe("resume");
    expect(eventFor("https://linkedin.com/in/michael-tiburcio", base)).toBe("linkedin");
    expect(eventFor("https://www.linkedin.com/in/michael-tiburcio", base)).toBe("linkedin");
    expect(eventFor("https://github.com/michaelt244/catch", base)).toBe("github");
    expect(eventFor("mailto:x@y.com", base)).toBe("email");
    expect(eventFor("https://mail.google.com/mail/?view=cm", base)).toBe("email");
  });
  it("ignores everything else", () => {
    expect(eventFor("#projects", base)).toBeNull();
    expect(eventFor("https://devpost.com/software/catch", base)).toBeNull();
  });
});

describe("formatPlace", () => {
  it("joins what it knows", () => {
    expect(formatPlace("San Jose", "CA", "US")).toBe("San Jose, CA, US");
    expect(formatPlace(null, null, "US")).toBe("US");
  });
  it("says unknown with nothing to go on", () => {
    expect(formatPlace(null, null, null)).toBe("Unknown");
  });
});

describe("formatSource", () => {
  it("prefers the tag, then the referring site", () => {
    expect(formatSource("stripe", "linkedin.com")).toBe("?r=stripe");
    expect(formatSource(null, "linkedin.com")).toBe("linkedin.com");
    expect(formatSource(null, null)).toBe("Direct");
  });
});

describe("optedOut", () => {
  it("spots the notrack cookie anywhere in the cookie string", () => {
    expect(optedOut("notrack=1")).toBe(true);
    expect(optedOut("theme=dark; notrack=1")).toBe(true);
    expect(optedOut("notrack=1; theme=dark")).toBe(true);
  });
  it("ignores look-alikes and missing cookies", () => {
    expect(optedOut("xnotrack=1")).toBe(false);
    expect(optedOut("notrack=10")).toBe(false);
    expect(optedOut("")).toBe(false);
    expect(optedOut(null)).toBe(false);
  });
});

describe("viewPayload", () => {
  it("builds the beacon the route accepts", () => {
    const payload = viewPayload(ID, { pathname: "/", search: "?r=Stripe&utm=x" }, "https://www.linkedin.com/");
    expect(payload).toEqual({ kind: "view", id: ID, path: "/", referrer: "https://www.linkedin.com/", tag: "Stripe" });
    expect(parseBeacon(payload)).toMatchObject({ kind: "view", tag: "stripe" });
  });
  it("sends nulls for a direct visit with no tag", () => {
    expect(viewPayload(ID, { pathname: "/", search: "" }, "")).toEqual({ kind: "view", id: ID, path: "/", referrer: null, tag: null });
  });
});

describe("keepAnalyticsEvent", () => {
  it("keeps visitors' page views", () => {
    expect(keepAnalyticsEvent("https://me.dev/?r=stripe", "theme=dark")).toBe(true);
  });
  it("drops Michael's browser and the stats page", () => {
    expect(keepAnalyticsEvent("https://me.dev/", "notrack=1")).toBe(false);
    expect(keepAnalyticsEvent("https://me.dev/stats", "")).toBe(false);
    expect(keepAnalyticsEvent("https://me.dev/stats?error=wrong", "")).toBe(false);
  });
  it("keeps pages that only start with the same letters", () => {
    expect(keepAnalyticsEvent("https://me.dev/statsboard", "")).toBe(true);
  });
});
