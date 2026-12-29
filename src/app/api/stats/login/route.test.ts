import { beforeEach, describe, expect, it, vi } from "vitest";
import { checkSession } from "@/lib/stats-crypto";

const store = vi.hoisted(() => ({
  lockedOut: false,
  reserveLoginAttempt: vi.fn(async () => (store.lockedOut ? null : 42)),
  clearLoginAttempt: vi.fn(async () => {}),
}));
vi.mock("@/lib/visits-db", () => ({
  reserveLoginAttempt: store.reserveLoginAttempt,
  clearLoginAttempt: store.clearLoginAttempt,
}));

const { POST } = await import("./route");

const PASSWORD = "correct horse";
const SECRET = "test-secret";

function signIn(password: string, headers: Record<string, string> = {}) {
  return new Request("https://me.dev/api/stats/login", {
    method: "POST",
    headers: { host: "me.dev", origin: "https://me.dev", "x-real-ip": "203.0.113.7", ...headers },
    body: new URLSearchParams({ password }),
  });
}

const cookies = (response: Response) => response.headers.getSetCookie();

beforeEach(() => {
  store.lockedOut = false;
  store.reserveLoginAttempt.mockClear();
  store.clearLoginAttempt.mockClear();
  process.env.STATS_PASSWORD = PASSWORD;
  process.env.STATS_SECRET = SECRET;
});

describe("POST /api/stats/login", () => {
  it("signs in with the right password and stops tracking this browser", async () => {
    const response = await POST(signIn(PASSWORD));
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe("/stats");
    const [session, notrack] = cookies(response);
    expect(session).toMatch(/^stats_session=[^;]+/);
    expect(session).toMatch(/HttpOnly/i);
    expect(session).toMatch(/SameSite=Strict/i);
    expect(session).toMatch(/Path=\//);
    expect(session).toMatch(/Max-Age=2592000/);
    const token = decodeURIComponent(session.split(";")[0].slice("stats_session=".length));
    expect(checkSession(token, SECRET, Date.now())).toBe(true);
    expect(notrack).toMatch(/^notrack=1;/);
    expect(notrack).toMatch(/Max-Age=31536000/);
    expect(notrack).not.toMatch(/HttpOnly/i);
    expect(store.clearLoginAttempt).toHaveBeenCalledWith(42);
  });

  it("counts a wrong password and sets no cookie", async () => {
    const response = await POST(signIn("wrong"));
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe("/stats?error=wrong");
    expect(cookies(response)).toEqual([]);
    expect(store.reserveLoginAttempt.mock.calls[0]).toEqual([expect.stringMatching(/^[0-9a-f]{32}$/)]);
    expect(store.clearLoginAttempt).not.toHaveBeenCalled();
  });

  it("makes an address wait after five failures, even with the right password", async () => {
    store.lockedOut = true;
    const response = await POST(signIn(PASSWORD));
    expect(response.headers.get("location")).toBe("/stats?error=wait");
    expect(cookies(response)).toEqual([]);
  });

  it("turns away sign-ins posted from other sites", async () => {
    const response = await POST(signIn(PASSWORD, { origin: "https://evil.example" }));
    expect(response.status).toBe(403);
    expect(cookies(response)).toEqual([]);
  });

  it("says so when stats aren't set up", async () => {
    delete process.env.STATS_PASSWORD;
    const response = await POST(signIn(PASSWORD));
    expect(response.headers.get("location")).toBe("/stats?error=off");
    expect(cookies(response)).toEqual([]);
  });
});
