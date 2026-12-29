import type postgres from "postgres";
import { db, databaseUrl } from "./db";
import type { Network, NetworkKind, ViewBeacon, VisitEvent } from "./visits";

/**
 * The visit log: one row per visit (a browser tab), plus recent /stats sign-in tries. No raw IP
 * address is stored, only a salted hash used to spot repeat visitors and floods. Server only.
 */

/** What the server adds to a page view. */
export type VisitMeta = {
  ipHash: string | null;
  city: string | null;
  region: string | null;
  country: string | null;
  network: Network | null;
  networkKind: NetworkKind;
  device: "mobile" | "desktop";
};

export type VisitRow = {
  id: string;
  createdAt: Date;
  path: string;
  referrerHost: string | null;
  tag: string | null;
  city: string | null;
  region: string | null;
  country: string | null;
  networkName: string | null;
  networkDomain: string | null;
  networkKind: NetworkKind;
  device: "mobile" | "desktop";
  events: VisitEvent[];
};

export type VisitSummary = {
  last7: number;
  last30: number;
  companies: { name: string; visits: number }[];
  tags: { tag: string; visits: number }[];
};

/** One address may start this many visits an hour; past that it's a script, not a recruiter. */
const PER_HOUR = 30;
/** The whole site saves at most this many visits an hour, so a crowd of addresses can't flood the log. */
export const VISITS_PER_HOUR_SITE_WIDE = 500;
/** One address gets this many /stats sign-in tries in this window... */
const LOGIN_TRIES = 5;
/** ...and the whole site this many, so guesses spread over many addresses still hit a wall. */
export const LOGIN_TRIES_SITE_WIDE = 20;
const LOGIN_WINDOW = "15 minutes";

// Kept across hot reloads in development, so the schema check runs once.
const cache = globalThis as unknown as { visitsSchema?: Promise<void> };

/** Creates the tables the first time this server instance needs them. */
function ready(sql: postgres.Sql) {
  cache.visitsSchema ??= (async () => {
    await sql`
      create table if not exists visits (
        id text primary key,
        created_at timestamptz not null default now(),
        last_seen_at timestamptz not null default now(),
        path text not null,
        referrer_host text,
        tag text,
        city text,
        region text,
        country text,
        network_name text,
        network_domain text,
        network_kind text not null,
        device text not null,
        ip_hash text,
        events text[] not null default '{}'
      )`;
    await sql`create index if not exists visits_recent on visits (created_at desc)`;
    await sql`create index if not exists visits_visitor on visits (ip_hash, created_at desc)`;
    await sql`
      create table if not exists stats_logins (
        id bigint generated always as identity primary key,
        ip_hash text not null,
        created_at timestamptz not null default now()
      )`;
    await sql`create index if not exists stats_logins_visitor on stats_logins (ip_hash, created_at desc)`;
  })().catch((error) => {
    cache.visitsSchema = undefined;
    throw error;
  });
  return cache.visitsSchema;
}

/** The log needs both a database and the secret that salts IP hashes. */
export const visitsAvailable = () => Boolean(databaseUrl && process.env.STATS_SECRET);

async function connect() {
  const sql = db();
  if (!sql) throw new Error("No database configured");
  await ready(sql);
  return sql;
}

/** Saves a page view. A tab that reports again (a reload) keeps its first row. */
export async function recordView(view: ViewBeacon, referrerHost: string | null, meta: VisitMeta): Promise<void> {
  const sql = await connect();
  // The checks and the insert run in one transaction under one lock, so a burst of requests
  // handled by several servers at once can't all pass the checks before any is saved.
  await sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(hashtext('visits'))`;
    const [recent] = await tx<{ mine: number; all: number }[]>`
      select count(*) filter (where ip_hash = ${meta.ipHash})::int as mine, count(*)::int as all
      from visits where created_at > now() - interval '1 hour'`;
    if (recent.all >= VISITS_PER_HOUR_SITE_WIDE || (meta.ipHash && recent.mine >= PER_HOUR)) return;
    await tx`
      insert into visits (id, path, referrer_host, tag, city, region, country, network_name, network_domain, network_kind, device, ip_hash)
      values (${view.id}, ${view.path}, ${referrerHost}, ${view.tag}, ${meta.city}, ${meta.region}, ${meta.country},
        ${meta.network?.name ?? null}, ${meta.network?.domain ?? null}, ${meta.networkKind}, ${meta.device}, ${meta.ipHash})
      on conflict (id) do nothing`;
  });
}

/** Adds a click to a visit from the last day, once. */
export async function recordEvent(id: string, event: VisitEvent): Promise<void> {
  const sql = await connect();
  await sql`
    update visits set events = array_append(events, ${event}), last_seen_at = now()
    where id = ${id} and created_at > now() - interval '1 day' and not (${event} = any(events))`;
}

type Row = {
  id: string;
  created_at: Date;
  path: string;
  referrer_host: string | null;
  tag: string | null;
  city: string | null;
  region: string | null;
  country: string | null;
  network_name: string | null;
  network_domain: string | null;
  network_kind: NetworkKind;
  device: "mobile" | "desktop";
  events: VisitEvent[];
};

/** The newest visits, newest first. */
export async function listVisits(limit = 200): Promise<VisitRow[]> {
  const sql = await connect();
  const rows = await sql<Row[]>`
    select id, created_at, path, referrer_host, tag, city, region, country, network_name, network_domain, network_kind, device, events
    from visits order by created_at desc limit ${limit}`;
  return rows.map((row) => ({
    id: row.id,
    createdAt: row.created_at,
    path: row.path,
    referrerHost: row.referrer_host,
    tag: row.tag,
    city: row.city,
    region: row.region,
    country: row.country,
    networkName: row.network_name,
    networkDomain: row.network_domain,
    networkKind: row.network_kind,
    device: row.device,
    events: row.events,
  }));
}

/** Visit counts for the last week and month, and the top companies and tags of the month. */
export async function visitSummary(): Promise<VisitSummary> {
  const sql = await connect();
  const [[counts], companies, tags] = await Promise.all([
    sql<{ last7: number; last30: number }[]>`
      select count(*) filter (where created_at > now() - interval '7 days')::int as last7, count(*)::int as last30
      from visits where created_at > now() - interval '30 days'`,
    sql<{ name: string; visits: number }[]>`
      select network_name as name, count(*)::int as visits from visits
      where created_at > now() - interval '30 days' and network_kind = 'company' and network_name is not null
      group by network_name order by visits desc, name limit 10`,
    sql<{ tag: string; visits: number }[]>`
      select tag, count(*)::int as visits from visits
      where created_at > now() - interval '30 days' and tag is not null
      group by tag order by visits desc, tag limit 10`,
  ]);
  return { last7: counts.last7, last30: counts.last30, companies: [...companies], tags: [...tags] };
}

/**
 * Takes one of an address's five sign-in tries for the next fifteen minutes (twenty for the whole
 * site), or returns null when they are used up. The try is taken before the password is checked,
 * under a lock, so guesses sent all at once can't slip past the limit. A successful sign-in gives its
 * try back with clearLoginAttempt.
 */
export async function reserveLoginAttempt(ipHash: string, known = false): Promise<number | null> {
  const sql = await connect();
  return sql.begin(async (tx) => {
    await tx`select pg_advisory_xact_lock(hashtext('stats-login'))`;
    const [recent] = await tx<{ mine: number; all: number }[]>`
      select count(*) filter (where ip_hash = ${ipHash})::int as mine, count(*)::int as all
      from stats_logins where created_at > now() - ${LOGIN_WINDOW}::interval`;
    // A known browser (one Michael signed in on before) skips the site-wide limit, so a crowd
    // guessing at the password can't lock him out. It still gets only five tries itself.
    if (recent.mine >= LOGIN_TRIES || (!known && recent.all >= LOGIN_TRIES_SITE_WIDE)) return null;
    const [row] = await tx<{ id: string }[]>`insert into stats_logins (ip_hash) values (${ipHash}) returning id`;
    return Number(row.id);
  });
}

export async function clearLoginAttempt(id: number): Promise<void> {
  const sql = await connect();
  await sql`delete from stats_logins where id = ${id}`;
}
