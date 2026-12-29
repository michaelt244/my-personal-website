import { beforeEach, describe, expect, it, vi } from "vitest";
import { checkSession, DEVICE_DAYS, deviceKey, sessionKey, sessionToken } from "@/lib/stats-crypto";

const store = vi.hoisted(() => ({
  isBot: false,
  lockedOut: false,
  reserveLoginAttempt: vi.fn<(ipHash: string, known?: boolean) => Promise<number | null>>(async (): Promise<number | null> => (store.lockedOut ? null : 42)),
  clearLoginAttempt: vi.fn(async () => {}),
}));
vi.mock("@/lib/visits-db", () => ({
  reserveLoginAttempt: store.reserveLoginAttempt,
  clearLoginAttempt: store.clearLoginAttempt,
}));
vi.mock("botid/server", () => ({ checkBotId: async () => ({ isBot: store.isBot, isHuman: !store.isBot, bypassed: false }) }));

const { POST } = await import("./route");

const PASSWORD = "correct horse";
const SECRET = "test-secret";

function signIn(body: unknown, headers: Record<string, string> = {}) {
  return new Request("https://me.dev/api/stats/login", {
    method: "POST",
    headers: { host: "me.dev", origin: "https://me.dev", "x-real-ip": "203.0.113.7", "content-type": "application/json", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

const cookies = (response: Response) => response.headers.getSetCookie();
const error = async (response: Response) => ((await response.json()) as { error?: string }).error;

beforeEach(() => {
  store.isBot = false;
  store.lockedOut = false;
  store.reserveLoginAttempt.mockClear();
  store.clearLoginAttempt.mockClear();
  process.env.STATS_PASSWORD = PASSWORD;
  process.env.STATS_SECRET = SECRET;
});

describe("POST /api/stats/login", () => {
  it("signs in with the right password and stops tracking this browser", async () => {
    const response = await POST(signIn({ password: PASSWORD }));
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("no-store");
    const [session, notrack, device] = cookies(response);
    expect(session).toMatch(/^stats_session=[^;]+/);
    expect(session).toMatch(/HttpOnly/i);
    expect(session).toMatch(/SameSite=Strict/i);
    expect(session).toMatch(/Path=\//);
    expect(session).toMatch(/Max-Age=2592000/);
    expect(notrack).toMatch(/^notrack=1;/);
    expect(notrack).toMatch(/Max-Age=31536000/);
    expect(notrack).not.toMatch(/HttpOnly/i);
    expect(device).toMatch(/^stats_device=[^;]+/);
    expect(device).toMatch(/HttpOnly/i);
    expect(device).toMatch(/SameSite=Strict/i);
    expect(device).toMatch(/Max-Age=31536000/);
    expect(store.clearLoginAttempt).toHaveBeenCalledWith(42);
  });

  it("ties the session to the password, so changing the password signs everyone out", async () => {
    const [session] = cookies(await POST(signIn({ password: PASSWORD })));
    const token = decodeURIComponent(session.split(";")[0].slice("stats_session=".length));
    expect(checkSession(token, sessionKey(SECRET, PASSWORD), Date.now())).toBe(true);
    expect(checkSession(token, sessionKey(SECRET, "a new password"), Date.now())).toBe(false);
    expect(checkSession(token, SECRET, Date.now())).toBe(false);
  });

  it("lets a browser that signed in before past the site-wide limit, but only with a real mark", async () => {
    const mark = encodeURIComponent(sessionToken(deviceKey(SECRET, PASSWORD), Date.now(), DEVICE_DAYS));
    await POST(signIn({ password: "wrong" }, { cookie: `notrack=1; stats_device=${mark}` }));
    expect(store.reserveLoginAttempt.mock.calls[0][1]).toBe(true);
    const forged = encodeURIComponent(sessionToken("guessed-key", Date.now(), DEVICE_DAYS));
    await POST(signIn({ password: "wrong" }, { cookie: `stats_device=${forged}` }));
    expect(store.reserveLoginAttempt.mock.calls[1][1]).toBe(false);
    await POST(signIn({ password: "wrong" }));
    expect(store.reserveLoginAttempt.mock.calls[2][1]).toBe(false);
  });

  it("counts tries from one IPv6 network together", async () => {
    await POST(signIn({ password: "wrong" }, { "x-real-ip": "2001:db8:1:2::1" }));
    await POST(signIn({ password: "wrong" }, { "x-real-ip": "2001:db8:1:2:ffff:ffff:ffff:ffff" }));
    const [first, second] = store.reserveLoginAttempt.mock.calls.map((call) => call[0]);
    expect(first).toBe(second);
  });

  it("counts a wrong password and sets no cookie", async () => {
    const response = await POST(signIn({ password: "wrong" }));
    expect(response.status).toBe(401);
    expect(await error(response)).toBe("wrong");
    expect(cookies(response)).toEqual([]);
    expect(store.reserveLoginAttempt.mock.calls[0]).toEqual([expect.stringMatching(/^[0-9a-f]{32}$/), false]);
    expect(store.clearLoginAttempt).not.toHaveBeenCalled();
  });

  it("treats a filled-in trap field as a wrong password, even with the right one", async () => {
    const response = await POST(signIn({ password: PASSWORD, website: "https://spam.example" }));
    expect(response.status).toBe(401);
    expect(await error(response)).toBe("wrong");
    expect(cookies(response)).toEqual([]);
    expect(store.reserveLoginAttempt).toHaveBeenCalledTimes(1);
    expect(store.clearLoginAttempt).not.toHaveBeenCalled();
  });

  it("makes an address wait once its tries are used up, even with the right password", async () => {
    store.lockedOut = true;
    const response = await POST(signIn({ password: PASSWORD }));
    expect(response.status).toBe(429);
    expect(await error(response)).toBe("wait");
    expect(cookies(response)).toEqual([]);
  });

  it("turns away automated sign-ins before using up a try", async () => {
    store.isBot = true;
    const response = await POST(signIn({ password: PASSWORD }));
    expect(response.status).toBe(403);
    expect(cookies(response)).toEqual([]);
    expect(store.reserveLoginAttempt).not.toHaveBeenCalled();
  });

  it("turns away sign-ins posted from other sites", async () => {
    const response = await POST(signIn({ password: PASSWORD }, { origin: "https://evil.example" }));
    expect(response.status).toBe(403);
    expect(cookies(response)).toEqual([]);
  });

  it("turns away oversized and malformed bodies as wrong passwords", async () => {
    expect((await POST(signIn({ password: "x".repeat(2000) }))).status).toBe(413);
    const junk = await POST(signIn("not json"));
    expect(junk.status).toBe(401);
    expect(cookies(junk)).toEqual([]);
  });

  it("says so when stats aren't set up", async () => {
    delete process.env.STATS_PASSWORD;
    const response = await POST(signIn({ password: PASSWORD }));
    expect(response.status).toBe(503);
    expect(await error(response)).toBe("off");
    expect(cookies(response)).toEqual([]);
  });
});
