import { describe, expect, it } from "vitest";
import { checkSession, DEVICE_DAYS, deviceKey, hashIp, samePassword, SESSION_DAYS, sessionKey, sessionToken } from "./stats-crypto";

const SECRET = "test-secret-not-a-real-one";
const NOW = Date.UTC(2026, 11, 28, 12);
const DAY = 24 * 60 * 60 * 1000;

describe("sessions", () => {
  it("accepts a token it signed", () => {
    expect(checkSession(sessionToken(SECRET, NOW), SECRET, NOW)).toBe(true);
    expect(checkSession(sessionToken(SECRET, NOW), SECRET, NOW + (SESSION_DAYS - 1) * DAY)).toBe(true);
  });
  it("turns away an expired token", () => {
    expect(checkSession(sessionToken(SECRET, NOW), SECRET, NOW + 31 * DAY)).toBe(false);
  });
  it("turns away a token signed with another secret", () => {
    expect(checkSession(sessionToken("another-secret", NOW), SECRET, NOW)).toBe(false);
  });
  it("turns away a token whose signature was changed", () => {
    const token = sessionToken(SECRET, NOW);
    const last = token.at(-1) === "0" ? "1" : "0";
    expect(checkSession(token.slice(0, -1) + last, SECRET, NOW)).toBe(false);
  });
  it("turns away a token whose expiry was pushed out", () => {
    const [, signature] = sessionToken(SECRET, NOW).split(".");
    expect(checkSession(`${NOW + 365 * DAY}.${signature}`, SECRET, NOW)).toBe(false);
  });
  it("turns away missing and malformed tokens", () => {
    for (const token of [undefined, "", "garbage", ".", "123.", ".abc"]) expect(checkSession(token, SECRET, NOW)).toBe(false);
  });
});

describe("samePassword", () => {
  it("matches the same password", () => {
    expect(samePassword("correct horse", "correct horse")).toBe(true);
  });
  it("rejects a different password, whatever its length", () => {
    expect(samePassword("correct horsf", "correct horse")).toBe(false);
    expect(samePassword("short", "correct horse")).toBe(false);
    expect(samePassword("", "correct horse")).toBe(false);
  });
});

describe("hashIp", () => {
  it("gives the same 32 hex characters for the same address", () => {
    const hash = hashIp("203.0.113.7", SECRET);
    expect(hash).toMatch(/^[0-9a-f]{32}$/);
    expect(hashIp("203.0.113.7", SECRET)).toBe(hash);
  });
  it("depends on the secret and never contains the address", () => {
    expect(hashIp("203.0.113.7", "other")).not.toBe(hashIp("203.0.113.7", SECRET));
    expect(hashIp("203.0.113.7", SECRET)).not.toContain("203.0.113.7");
  });
});

describe("sessionKey", () => {
  it("changes when the password changes, so old sessions stop working", () => {
    const token = sessionToken(sessionKey(SECRET, "first password"), NOW);
    expect(checkSession(token, sessionKey(SECRET, "first password"), NOW)).toBe(true);
    expect(checkSession(token, sessionKey(SECRET, "second password"), NOW)).toBe(false);
  });
  it("changes when the secret changes", () => {
    expect(sessionKey("a", "pw")).not.toBe(sessionKey("b", "pw"));
  });
  it("never contains the password", () => {
    expect(sessionKey(SECRET, "first password")).not.toContain("first password");
  });
});

describe("known browsers", () => {
  it("can be marked for a year", () => {
    const key = deviceKey(SECRET, "pw");
    const token = sessionToken(key, NOW, DEVICE_DAYS);
    expect(DEVICE_DAYS).toBe(365);
    expect(checkSession(token, key, NOW + 364 * DAY)).toBe(true);
    expect(checkSession(token, key, NOW + 366 * DAY)).toBe(false);
  });
  it("use a different key from sessions, so one cookie can't stand in for the other", () => {
    expect(deviceKey(SECRET, "pw")).not.toBe(sessionKey(SECRET, "pw"));
    const device = sessionToken(deviceKey(SECRET, "pw"), NOW, DEVICE_DAYS);
    expect(checkSession(device, sessionKey(SECRET, "pw"), NOW)).toBe(false);
  });
});
