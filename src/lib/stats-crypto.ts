import { createHash, createHmac, timingSafeEqual } from "node:crypto";

/**
 * The secret-based pieces behind /stats: a signed sign-in cookie, a constant time password
 * check, and the salted hash that stands in for a visitor's IP address. Server only.
 */

/** How long a /stats sign-in lasts. */
export const SESSION_DAYS = 30;
/** How long a browser stays known after signing in: known browsers skip the site-wide try limit. */
export const DEVICE_DAYS = 365;
const DAY_MS = 24 * 60 * 60 * 1000;

const sign = (value: string, secret: string) => createHmac("sha256", secret).update(value).digest("hex");

function sameBytes(a: Buffer, b: Buffer) {
  return a.length === b.length && timingSafeEqual(a, b);
}

/** A signed token: when it expires, and a signature over that time. */
export function sessionToken(secret: string, now: number, days = SESSION_DAYS): string {
  const expires = String(now + days * DAY_MS);
  return `${expires}.${sign(expires, secret)}`;
}

/** True only for an unexpired token signed with this secret. */
export function checkSession(token: string | undefined, secret: string, now: number): boolean {
  if (!token) return false;
  const [expires, signature, ...rest] = token.split(".");
  if (rest.length || !/^\d+$/.test(expires ?? "") || !/^[0-9a-f]{64}$/.test(signature ?? "")) return false;
  if (!sameBytes(Buffer.from(signature, "hex"), Buffer.from(sign(expires, secret), "hex"))) return false;
  return Number(expires) > now;
}

/** Compares digests rather than the passwords, so the time taken never depends on either. */
export function samePassword(given: string, expected: string): boolean {
  const digest = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(given), digest(expected));
}

/** A visitor's IP address, salted with the secret and cut short, so it can't be read back. */
export function hashIp(ip: string, secret: string): string {
  return sign(ip, secret).slice(0, 32);
}

/**
 * The key that signs /stats sessions: the secret and the password together, so changing the
 * password in Vercel signs every browser out.
 */
export function sessionKey(secret: string, password: string): string {
  return sign(`session|${password}`, secret);
}

/** The key that marks a browser as one Michael signed in on. Separate from sessionKey. */
export function deviceKey(secret: string, password: string): string {
  return sign(`device|${password}`, secret);
}
