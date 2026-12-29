import { isIP } from "node:net";
import { ipAddress } from "@vercel/functions";

/** Request helpers shared by the routes behind visit tracking. Server only. */

/** True unless the browser says the request came from another site's page. */
export function fromThisSite(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("host") ?? new URL(request.url).host;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** The visitor's IP address as Vercel reports it, or null (e.g. in some local setups). */
export function clientIp(request: Request): string | null {
  return ipAddress(request) || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null;
}

/**
 * What rate limits count by. An IPv4 address as it is; an IPv6 address by its /64 network,
 * since one person or household gets a whole /64 and could otherwise rotate through it.
 */
export function rateKey(ip: string): string {
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
  if (mapped) return mapped[1];
  if (isIP(ip) !== 6) return ip;
  const [head, tail] = ip.toLowerCase().split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const groups = tail === undefined ? left : [...left, ...Array(8 - left.length - right.length).fill("0"), ...right];
  return `${groups.slice(0, 4).map((group) => group.replace(/^0+(?=.)/, "")).join(":")}::/64`;
}
