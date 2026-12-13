import { createHash } from "node:crypto";
import { RegExpMatcher, englishDataset, englishRecommendedTransformers } from "obscenity";
import postgres from "postgres";
import { type Entry, type Field, parseFigure } from "./guestbook";

/**
 * The guestbook's storage: one Postgres table. Locally that is a Docker Postgres (DATABASE_URL
 * in .env.local); live it is Neon, connected through Vercel's integration, which names its
 * variables with the GUESTBOOK_ prefix. Server only.
 */

const url = process.env.GUESTBOOK_DATABASE_URL ?? process.env.DATABASE_URL;

/** How many figures the page loads: enough to fill the explorable world. */
export const SHOWN = 150;
/** One visitor may post once a minute and a few times a day; the whole guestbook, so many an hour. */
const PER_MINUTE = 1;
const PER_DAY = 5;
const PER_HOUR_TOTAL = 300;

type Sql = postgres.Sql;
// Kept across hot reloads in development, so each edit doesn't open a new connection.
const cache = globalThis as unknown as { guestbookSql?: Sql; guestbookReady?: Promise<void> };

function db() {
  if (!url) return null;
  // One connection per server instance; `prepare: false` suits Neon's pooled endpoint.
  cache.guestbookSql ??= postgres(url, { max: 1, idle_timeout: 20, connect_timeout: 10, prepare: false, onnotice: () => {} });
  return cache.guestbookSql;
}

/** Creates the table the first time this server instance needs it. */
function ready(sql: Sql) {
  cache.guestbookReady ??= (async () => {
    await sql`
      create table if not exists guestbook (
        id bigint generated always as identity primary key,
        name text not null check (char_length(name) between 1 and 40),
        message text not null check (char_length(message) between 1 and 240),
        figure jsonb not null,
        ip_hash text not null,
        hidden boolean not null default false,
        created_at timestamptz not null default now()
      )`;
    await sql`create index if not exists guestbook_recent on guestbook (created_at desc) where not hidden`;
    await sql`create index if not exists guestbook_visitor on guestbook (ip_hash, created_at desc)`;
  })().catch((error) => {
    cache.guestbookReady = undefined;
    throw error;
  });
  return cache.guestbookReady;
}

export const available = () => Boolean(url);

type Row = { id: string; name: string; message: string; figure: unknown; created_at: Date };

function toEntry(row: Row): Entry | null {
  const figure = parseFigure(row.figure);
  return figure ? { id: Number(row.id), name: row.name, message: row.message, figure, createdAt: row.created_at.toISOString() } : null;
}

/** The newest figures, newest first. To take one down, set `hidden` on its row in the Neon table editor. */
export async function listEntries(): Promise<Entry[]> {
  const sql = db();
  if (!sql) return [];
  await ready(sql);
  const rows = await sql<Row[]>`
    select id, name, message, figure, created_at from guestbook
    where not hidden order by created_at desc limit ${SHOWN}`;
  return rows.map(toEntry).filter((entry): entry is Entry => entry !== null);
}

const matcher = new RegExpMatcher({ ...englishDataset.build(), ...englishRecommendedTransformers });

/**
 * Visitors are told apart by a one way hash of their IP address, salted with the database
 * address (a secret), so the table never holds an address that could be read back.
 */
const visitor = (ip: string) => createHash("sha256").update(`${url}|${ip}`).digest("hex").slice(0, 32);

export type Added = { ok: true; entry: Entry } | { ok: false; status: number; error: string; field?: Field };

export async function addEntry(value: { name: string; message: string; figure: Entry["figure"] }, ip: string): Promise<Added> {
  const sql = db();
  if (!sql) return { ok: false, status: 503, error: "The guestbook is taking a break. Try again in a bit." };
  if (matcher.hasMatch(value.name)) return { ok: false, status: 400, field: "name", error: "Let's keep it friendly." };
  if (matcher.hasMatch(value.message)) return { ok: false, status: 400, field: "message", error: "Let's keep it friendly." };
  await ready(sql);

  const hash = visitor(ip);
  // The limit checks and the insert run as one transaction under a lock, so a burst of posts
  // sent at the same moment can't all pass the checks before any of them is counted.
  const result = await sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(hashtext('guestbook-post'))`;
    const [mine] = await tx<{ minute: number; day: number }[]>`
      select
        count(*) filter (where created_at > now() - interval '1 minute')::int as minute,
        count(*)::int as day
      from guestbook where ip_hash = ${hash} and created_at > now() - interval '1 day'`;
    if (mine.minute >= PER_MINUTE) return { ok: false, status: 429, error: "You just posted. Give it a minute." } as const;
    if (mine.day >= PER_DAY) return { ok: false, status: 429, error: "That's plenty for today. Come back tomorrow." } as const;
    const [all] = await tx<{ hour: number }[]>`
      select count(*)::int as hour from guestbook where created_at > now() - interval '1 hour'`;
    if (all.hour >= PER_HOUR_TOTAL) return { ok: false, status: 429, error: "The park is packed right now. Try again later." } as const;
    const [row] = await tx<Row[]>`
      insert into guestbook (name, message, figure, ip_hash)
      values (${value.name}, ${value.message}, ${sql.json(value.figure)}, ${hash})
      returning id, name, message, figure, created_at`;
    return { ok: true, row } as const;
  });
  if (!result.ok) return result;
  const row = result.row;
  const entry = toEntry(row);
  return entry ? { ok: true, entry } : { ok: false, status: 500, error: "Something went wrong. Try again." };
}
