import { addEntry, available, listEntries } from "@/lib/guestbook-db";
import { parseEntry } from "@/lib/guestbook";

/** Requests bigger than this are not a name, a message and a figure. */
const MAX_BYTES = 4096;

const unavailable = () => Response.json({ error: "The guestbook is taking a break. Try again in a bit." }, { status: 503 });

export async function GET() {
  if (!available()) return unavailable();
  try {
    const entries = await listEntries();
    // Vercel's cache may serve this for a few seconds; browsers always ask again. A new post
    // shows to its author at once either way.
    return Response.json({ entries }, { headers: { "Cache-Control": "public, max-age=0, s-maxage=5, stale-while-revalidate=30" } });
  } catch (error) {
    console.error("guestbook list failed", error);
    return unavailable();
  }
}

export async function POST(request: Request) {
  if (!available()) return unavailable();
  // Only this site's own page may post.
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) {
    return Response.json({ error: "Not allowed." }, { status: 403 });
  }
  const text = await request.text();
  if (text.length > MAX_BYTES) return Response.json({ error: "That's too much." }, { status: 413 });
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(text);
  } catch {
    return Response.json({ error: "That didn't look right." }, { status: 400 });
  }
  // A field people never see: only bots fill it in.
  if (body.website) return Response.json({ error: "Not allowed." }, { status: 400 });

  const parsed = parseEntry(body);
  if (!parsed.ok) return Response.json({ error: parsed.error, field: parsed.field }, { status: 400 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  try {
    const added = await addEntry(parsed.value, ip);
    if (!added.ok) return Response.json({ error: added.error, field: added.field }, { status: added.status });
    return Response.json({ entry: added.entry }, { status: 201 });
  } catch (error) {
    console.error("guestbook post failed", error);
    return unavailable();
  }
}
