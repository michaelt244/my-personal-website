import { geolocation, ipAddress } from "@vercel/functions";
import { lookupNetwork } from "@/lib/ipinfo";
import { hashIp } from "@/lib/stats-crypto";
import { classifyNetwork, deviceOf, isBot, parseBeacon, referrerHost } from "@/lib/visits";
import { recordEvent, recordView, visitsAvailable } from "@/lib/visits-db";

/**
 * Where the page's beacon reports a visit and its clicks. It always answers quickly and says
 * nothing useful back: skipped and saved visits both get a 204.
 */

/** A beacon is a few hundred bytes; anything much bigger isn't one. */
const MAX_BYTES = 2048;

const done = () => new Response(null, { status: 204 });
const refuse = (status: number) => new Response(null, { status });

function sameSite(request: Request, host: string) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Michael's own browser carries this cookie once he has signed in to /stats. */
const skipsTracking = (request: Request) => /(?:^|;\s*)notrack=1(?:;|$)/.test(request.headers.get("cookie") ?? "");

export async function POST(request: Request) {
  if (!visitsAvailable()) return done();
  const host = request.headers.get("host") ?? new URL(request.url).host;
  if (!sameSite(request, host)) return refuse(403);
  const text = await request.text();
  if (text.length > MAX_BYTES) return refuse(413);
  const userAgent = request.headers.get("user-agent");
  if (skipsTracking(request) || isBot(userAgent)) return done();

  let beacon;
  try {
    beacon = parseBeacon(JSON.parse(text));
  } catch {
    beacon = null;
  }
  if (!beacon) return refuse(400);

  try {
    if (beacon.kind === "event") {
      await recordEvent(beacon.id, beacon.event);
      return done();
    }
    const ip = ipAddress(request) || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null;
    const geo = geolocation(request);
    const network = ip ? await lookupNetwork(ip, process.env.IPINFO_TOKEN) : null;
    await recordView(beacon, referrerHost(beacon.referrer, host), {
      ipHash: ip ? hashIp(ip, process.env.STATS_SECRET!) : null,
      city: geo.city ?? null,
      region: geo.countryRegion ?? null,
      country: geo.country ?? null,
      network,
      networkKind: classifyNetwork(network),
      device: deviceOf(userAgent),
    });
  } catch (error) {
    console.error("visit log failed", error);
  }
  return done();
}
