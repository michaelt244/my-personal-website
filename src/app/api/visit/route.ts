import { geolocation } from "@vercel/functions";
import { checkBotId } from "botid/server";
import { lookupNetwork } from "@/lib/ipinfo";
import { clientIp, fromThisSite, rateKey } from "@/lib/request";
import { hashIp } from "@/lib/stats-crypto";
import { classifyNetwork, deviceOf, isBot, optedOut, parseBeacon, referrerHost } from "@/lib/visits";
import { recordEvent, recordView, visitsAvailable } from "@/lib/visits-db";

/**
 * Where the page's beacon reports a visit and its clicks. It always answers quickly and says
 * nothing useful back: skipped and saved visits both get a 204.
 */

/** A beacon is a few hundred bytes; anything much bigger isn't one. */
const MAX_BYTES = 2048;

const done = () => new Response(null, { status: 204 });
const refuse = (status: number) => new Response(null, { status });

export async function POST(request: Request) {
  if (!visitsAvailable()) return done();
  const host = request.headers.get("host") ?? new URL(request.url).host;
  if (!fromThisSite(request)) return refuse(403);
  const text = await request.text();
  if (text.length > MAX_BYTES) return refuse(413);
  const userAgent = request.headers.get("user-agent");
  if (optedOut(request.headers.get("cookie")) || isBot(userAgent)) return done();

  let beacon;
  try {
    beacon = parseBeacon(JSON.parse(text));
  } catch {
    beacon = null;
  }
  if (!beacon) return refuse(400);
  // Vercel BotID: the page's script proves a real browser sent this. Scripts and headless
  // browsers that slipped past the checks above stop here.
  if ((await checkBotId()).isBot) return done();

  try {
    if (beacon.kind === "event") {
      await recordEvent(beacon.id, beacon.event);
      return done();
    }
    const ip = clientIp(request);
    const geo = geolocation(request);
    const network = ip ? await lookupNetwork(ip, process.env.IPINFO_TOKEN) : null;
    await recordView(beacon, referrerHost(beacon.referrer, host), {
      ipHash: ip ? hashIp(rateKey(ip), process.env.STATS_SECRET!) : null,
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
