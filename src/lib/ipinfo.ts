import { isIP } from "node:net";
import type { Network } from "./visits";

/**
 * Who owns a visitor's network, from IPinfo Lite (free, no request cap, needs a token). It names
 * the owner (e.g. "Google LLC", google.com) but not the city; the city comes from Vercel's
 * headers. Any failure gives null, so a visit is never lost to a slow or broken lookup. Server only.
 */

const TIMEOUT_MS = 1500;

/** Loopback, private, link-local and carrier NAT addresses: IPinfo has nothing to say about them. */
function isPrivate(ip: string): boolean {
  const version = isIP(ip);
  if (version === 4) {
    const [a, b] = ip.split(".").map(Number);
    return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127);
  }
  if (version === 6) {
    const lower = ip.toLowerCase();
    if (lower.startsWith("::ffff:")) return isPrivate(lower.slice(7));
    return lower === "::" || lower === "::1" || /^f[cd]/.test(lower) || /^fe[89ab]/.test(lower);
  }
  return true;
}

export async function lookupNetwork(ip: string, token: string | undefined, fetchImpl: typeof fetch = fetch): Promise<Network | null> {
  if (!token || isPrivate(ip)) return null;
  try {
    const response = await fetchImpl(`https://api.ipinfo.io/lite/${encodeURIComponent(ip)}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
    if (!response.ok) return null;
    const body = (await response.json()) as { as_name?: unknown; as_domain?: unknown };
    if (typeof body.as_name !== "string" || !body.as_name) return null;
    return { name: body.as_name, domain: typeof body.as_domain === "string" && body.as_domain ? body.as_domain : null };
  } catch {
    return null;
  }
}
