import { checkBotId } from "botid/server";
import { clientIp, fromThisSite, rateKey } from "@/lib/request";
import { checkSession, DEVICE_DAYS, deviceKey, hashIp, samePassword, SESSION_DAYS, sessionKey, sessionToken } from "@/lib/stats-crypto";
import { clearLoginAttempt, reserveLoginAttempt } from "@/lib/visits-db";

/**
 * The /stats sign-in form posts here with fetch. Layers, in order: same-site check, Vercel
 * BotID, a limit on tries (per address or IPv6 /64, and site-wide unless this browser signed
 * in before), a trap field only bots fill in, and a constant time password check. The password
 * never leaves the server.
 */

/** A password and a trap field are a few dozen bytes. */
const MAX_BYTES = 1024;
const DAY_SECONDS = 24 * 60 * 60;
const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";

function reply(status: number, body: object, cookies: string[] = []) {
  const headers = new Headers({ "Cache-Control": "no-store" });
  for (const cookie of cookies) headers.append("Set-Cookie", cookie);
  return Response.json(body, { status, headers });
}

function cookie(request: Request, name: string): string | undefined {
  for (const part of request.headers.get("cookie")?.split(";") ?? []) {
    const [key, ...value] = part.trim().split("=");
    if (key !== name) continue;
    try {
      return decodeURIComponent(value.join("="));
    } catch {
      return undefined;
    }
  }
  return undefined;
}

async function readForm(request: Request): Promise<{ password: string; trap: string } | "too-big"> {
  const text = await request.text();
  if (text.length > MAX_BYTES) return "too-big";
  try {
    const body = JSON.parse(text) as { password?: unknown; website?: unknown };
    return { password: typeof body.password === "string" ? body.password : "", trap: typeof body.website === "string" ? body.website : "" };
  } catch {
    return { password: "", trap: "" };
  }
}

export async function POST(request: Request) {
  const expected = process.env.STATS_PASSWORD;
  const secret = process.env.STATS_SECRET;
  if (!expected || !secret) return reply(503, { error: "off" });
  if (!fromThisSite(request)) return reply(403, { error: "denied" });
  const form = await readForm(request);
  if (form === "too-big") return reply(413, { error: "wrong" });
  if ((await checkBotId()).isBot) return reply(403, { error: "denied" });

  // Each try is reserved before the password is looked at, so guesses can't race the limit.
  const now = Date.now();
  const known = checkSession(cookie(request, "stats_device"), deviceKey(secret, expected), now);
  const attempt = await reserveLoginAttempt(hashIp(rateKey(clientIp(request) ?? "unknown"), secret), known);
  if (attempt === null) return reply(429, { error: "wait" });
  // The trap field is hidden from people; anything in it means a bot filled the form.
  if (form.trap || !samePassword(form.password, expected)) return reply(401, { error: "wrong" });
  await clearLoginAttempt(attempt);

  const token = encodeURIComponent(sessionToken(sessionKey(secret, expected), now));
  const mark = encodeURIComponent(sessionToken(deviceKey(secret, expected), now, DEVICE_DAYS));
  return reply(200, { ok: true }, [
    `stats_session=${token}; Path=/; Max-Age=${SESSION_DAYS * DAY_SECONDS}; HttpOnly; SameSite=Strict${secure}`,
    // Readable by the page on purpose: the beacon and Vercel Analytics check it to skip this browser.
    `notrack=1; Path=/; Max-Age=${365 * DAY_SECONDS}; SameSite=Lax${secure}`,
    // Only ever sent back to this route: it lets this browser past the site-wide try limit.
    `stats_device=${mark}; Path=/api/stats; Max-Age=${DEVICE_DAYS * DAY_SECONDS}; HttpOnly; SameSite=Strict${secure}`,
  ]);
}
