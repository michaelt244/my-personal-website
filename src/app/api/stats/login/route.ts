import { clientIp, fromThisSite } from "@/lib/request";
import { hashIp, samePassword, SESSION_DAYS, sessionToken } from "@/lib/stats-crypto";
import { clearLoginAttempt, reserveLoginAttempt } from "@/lib/visits-db";

/**
 * The /stats sign-in form posts here. Every outcome is a redirect back to /stats, which shows
 * either the numbers or the form with a short reason. Each address gets five tries per fifteen
 * minutes; a successful sign-in gives its try back.
 */

const DAY_SECONDS = 24 * 60 * 60;
const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";

function back(query = "", cookies: string[] = []) {
  const headers = new Headers({ Location: `/stats${query}`, "Cache-Control": "no-store" });
  for (const cookie of cookies) headers.append("Set-Cookie", cookie);
  return new Response(null, { status: 303, headers });
}

export async function POST(request: Request) {
  const expected = process.env.STATS_PASSWORD;
  const secret = process.env.STATS_SECRET;
  if (!expected || !secret) return back("?error=off");
  if (!fromThisSite(request)) return new Response(null, { status: 403 });

  const attempt = await reserveLoginAttempt(hashIp(clientIp(request) ?? "unknown", secret));
  if (attempt === null) return back("?error=wait");

  let given = "";
  try {
    const value = (await request.formData()).get("password");
    if (typeof value === "string") given = value;
  } catch {
    // A body that isn't a form is just a wrong password.
  }
  if (!samePassword(given, expected)) return back("?error=wrong");
  await clearLoginAttempt(attempt);

  const token = encodeURIComponent(sessionToken(secret, Date.now()));
  return back("", [
    `stats_session=${token}; Path=/; Max-Age=${SESSION_DAYS * DAY_SECONDS}; HttpOnly; SameSite=Strict${secure}`,
    // Readable by the page on purpose: the beacon and Vercel Analytics check it to skip this browser.
    `notrack=1; Path=/; Max-Age=${365 * DAY_SECONDS}; SameSite=Lax${secure}`,
  ]);
}
