import { beforeEach, describe, expect, it, vi } from "vitest";

const store = vi.hoisted(() => ({
  isBot: false,
  available: true,
  recordView: vi.fn(async () => {}),
  recordEvent: vi.fn(async () => {}),
  lookupNetwork: vi.fn(async () => ({ name: "Google LLC", domain: "google.com" }) as { name: string; domain: string | null } | null),
}));
vi.mock("@/lib/visits-db", () => ({
  visitsAvailable: () => store.available,
  recordView: store.recordView,
  recordEvent: store.recordEvent,
}));
vi.mock("@/lib/ipinfo", () => ({ lookupNetwork: store.lookupNetwork }));
vi.mock("botid/server", () => ({ checkBotId: async () => ({ isBot: store.isBot, isHuman: !store.isBot, bypassed: false }) }));

const { POST } = await import("./route");

const CHROME = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const ID = "a1b2c3d4-e5f6";
const VIEW = { kind: "view", id: ID, path: "/", referrer: "https://www.linkedin.com/feed", tag: "Stripe" };

function post(body: unknown, headers: Record<string, string> = {}) {
  return new Request("https://me.dev/api/visit", {
    method: "POST",
    headers: {
      host: "me.dev",
      origin: "https://me.dev",
      "user-agent": CHROME,
      "x-real-ip": "8.8.8.8",
      "x-vercel-ip-city": "San%20Jose",
      "x-vercel-ip-country-region": "CA",
      "x-vercel-ip-country": "US",
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

beforeEach(() => {
  store.isBot = false;
  store.available = true;
  store.recordView.mockClear();
  store.recordEvent.mockClear();
  store.lookupNetwork.mockClear();
  process.env.STATS_SECRET = "test-secret";
  process.env.IPINFO_TOKEN = "test-token";
});

describe("POST /api/visit", () => {
  it("saves a page view with place, network and source, but never the raw address", async () => {
    const response = await POST(post(VIEW));
    expect(response.status).toBe(204);
    expect(store.lookupNetwork).toHaveBeenCalledWith("8.8.8.8", "test-token");
    expect(store.recordView).toHaveBeenCalledTimes(1);
    const [view, referrer, meta] = store.recordView.mock.calls[0] as unknown as [unknown, string, Record<string, unknown>];
    expect(view).toEqual({ ...VIEW, tag: "stripe" });
    expect(referrer).toBe("linkedin.com");
    expect(meta).toMatchObject({
      city: "San Jose",
      region: "CA",
      country: "US",
      network: { name: "Google LLC", domain: "google.com" },
      networkKind: "company",
      device: "desktop",
    });
    expect(meta.ipHash).toMatch(/^[0-9a-f]{32}$/);
    expect(JSON.stringify(store.recordView.mock.calls)).not.toContain("8.8.8.8");
  });

  it("falls back to the forwarded address", async () => {
    await POST(post(VIEW, { "x-real-ip": "", "x-forwarded-for": "1.1.1.1, 10.0.0.1" }));
    expect(store.lookupNetwork).toHaveBeenCalledWith("1.1.1.1", "test-token");
  });

  it("still saves the visit when the lookup finds nothing", async () => {
    store.lookupNetwork.mockResolvedValueOnce(null);
    await POST(post(VIEW));
    expect(store.recordView.mock.calls[0]).toMatchObject([{}, "linkedin.com", { network: null, networkKind: "unknown" }]);
  });

  it("saves a click", async () => {
    const response = await POST(post({ kind: "event", id: ID, event: "resume" }));
    expect(response.status).toBe(204);
    expect(store.recordEvent).toHaveBeenCalledWith(ID, "resume");
    expect(store.lookupNetwork).not.toHaveBeenCalled();
  });

  it("turns away other sites", async () => {
    expect((await POST(post(VIEW, { origin: "https://evil.example" }))).status).toBe(403);
    expect(store.recordView).not.toHaveBeenCalled();
  });

  it("turns away oversized bodies", async () => {
    expect((await POST(post({ ...VIEW, padding: "x".repeat(3000) }))).status).toBe(413);
    expect(store.recordView).not.toHaveBeenCalled();
  });

  it("turns away malformed beacons", async () => {
    expect((await POST(post("nope"))).status).toBe(400);
    expect((await POST(post({ kind: "view", id: "short", path: "/" }))).status).toBe(400);
    expect(store.recordView).not.toHaveBeenCalled();
  });

  it("quietly skips bots, Michael's browser and a missing setup", async () => {
    expect((await POST(post(VIEW, { "user-agent": "curl/8.4" }))).status).toBe(204);
    expect((await POST(post(VIEW, { cookie: "theme=dark; notrack=1" }))).status).toBe(204);
    store.available = false;
    expect((await POST(post(VIEW))).status).toBe(204);
    expect(store.recordView).not.toHaveBeenCalled();
  });

  it("counts visits from one IPv6 network together for the flood limit", async () => {
    await POST(post(VIEW, { "x-real-ip": "2001:db8:1:2::1" }));
    await POST(post({ ...VIEW, id: "f9e8d7c6-b5a4" }, { "x-real-ip": "2001:db8:1:2:aaaa::2" }));
    const [first, second] = store.recordView.mock.calls.map((call) => (call as unknown[])[2] as { ipHash: string });
    expect(first.ipHash).toMatch(/^[0-9a-f]{32}$/);
    expect(first.ipHash).toBe(second.ipHash);
  });

  it("quietly skips anything BotID says is automated", async () => {
    store.isBot = true;
    expect((await POST(post(VIEW))).status).toBe(204);
    expect((await POST(post({ kind: "event", id: ID, event: "resume" }))).status).toBe(204);
    expect(store.recordView).not.toHaveBeenCalled();
    expect(store.recordEvent).not.toHaveBeenCalled();
    expect(store.lookupNetwork).not.toHaveBeenCalled();
  });

  it("answers 204 even when the database fails", async () => {
    store.recordView.mockRejectedValueOnce(new Error("db down"));
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await POST(post(VIEW))).status).toBe(204);
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});
