import { addEntry, available, listEntries, removeEntry, updateEntry } from "@/lib/guestbook-db";
import { parseEntry, parseOwner } from "@/lib/guestbook";

/** Requests bigger than this are not a name, a message and a figure. */
const MAX_BYTES = 4096;

const unavailable = () => Response.json({ error: "The guestbook is taking a break. Try again in a bit." }, { status: 503 });
const refuse = (error: string, status: number) => Response.json({ error }, { status });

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

/**
 * What every change has to pass before it is looked at: the guestbook is up, the request comes
 * from this site's own page, it is small, it is JSON, and the field only bots fill in is empty.
 * Returns the body, or the response that turns the request away.
 */
async function readChange(request: Request): Promise<Record<string, unknown> | Response> {
  if (!available()) return unavailable();
  const origin = request.headers.get("origin");
  if (origin && new URL(origin).host !== request.headers.get("host")) return refuse("Not allowed.", 403);
  const text = await request.text();
  if (text.length > MAX_BYTES) return refuse("That's too much.", 413);
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    return refuse("That didn't look right.", 400);
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return refuse("That didn't look right.", 400);
  const fields = body as Record<string, unknown>;
  if (fields.website) return refuse("Not allowed.", 400);
  return fields;
}

export async function POST(request: Request) {
  const body = await readChange(request);
  if (body instanceof Response) return body;
  const parsed = parseEntry(body);
  if (!parsed.ok) return Response.json({ error: parsed.error, field: parsed.field }, { status: 400 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  try {
    const added = await addEntry(parsed.value, ip);
    if (!added.ok) return Response.json({ error: added.error, field: added.field }, { status: added.status });
    // The key goes to this browser only, once: it is what lets the poster edit or remove the figure later.
    return Response.json({ entry: added.entry, key: added.key }, { status: 201 });
  } catch (error) {
    console.error("guestbook post failed", error);
    return unavailable();
  }
}

/** Changes a figure: its id and edit key, plus a name, message and figure checked like a new post. */
export async function PATCH(request: Request) {
  const body = await readChange(request);
  if (body instanceof Response) return body;
  const owner = parseOwner(body);
  if (!owner) return refuse("That figure isn't yours to change.", 403);
  const parsed = parseEntry(body);
  if (!parsed.ok) return Response.json({ error: parsed.error, field: parsed.field }, { status: 400 });
  try {
    const changed = await updateEntry(owner, parsed.value);
    if (!changed.ok) return Response.json({ error: changed.error, field: changed.field }, { status: changed.status });
    return Response.json({ entry: changed.entry });
  } catch (error) {
    console.error("guestbook edit failed", error);
    return unavailable();
  }
}

/** Removes a figure for good: its id and edit key. */
export async function DELETE(request: Request) {
  const body = await readChange(request);
  if (body instanceof Response) return body;
  const owner = parseOwner(body);
  if (!owner) return refuse("That figure isn't yours to remove.", 403);
  try {
    return (await removeEntry(owner)) ? new Response(null, { status: 204 }) : refuse("That figure isn't yours to remove.", 403);
  } catch (error) {
    console.error("guestbook remove failed", error);
    return unavailable();
  }
}
