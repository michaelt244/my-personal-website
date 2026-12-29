import { randomUUID } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { db } from "./db";
import { clearLoginAttempt, listVisits, LOGIN_TRIES_SITE_WIDE, recordEvent, recordView, reserveLoginAttempt, VISITS_PER_HOUR_SITE_WIDE, type VisitMeta, visitSummary } from "./visits-db";

/**
 * Runs against a real Postgres, so only when DATABASE_URL points at one (the local Docker
 * database): `DATABASE_URL=... npx vitest run src/lib/visits-db.test.ts`. Everything it writes
 * uses a "test-" id or hash and is removed afterwards.
 */

const run = randomUUID().slice(0, 8);
const id = (name: string) => `test-${run}-${name}`;
const meta = (overrides: Partial<VisitMeta> = {}): VisitMeta => ({
  ipHash: `test-${run}`,
  city: "Seattle",
  region: "WA",
  country: "US",
  network: { name: `Testco ${run}`, domain: `testco-${run}.com` },
  networkKind: "company",
  device: "desktop",
  ...overrides,
});
const view = (name: string, tag: string | null = null) => ({ kind: "view" as const, id: id(name), path: "/", referrer: null, tag });
const find = async (name: string) => (await listVisits(1000)).filter((row) => row.id === id(name));

describe.skipIf(!process.env.DATABASE_URL)("visit log", () => {
  afterAll(async () => {
    const sql = db();
    if (!sql) return;
    await sql`delete from visits where id like ${`test-${run}-%`}`;
    await sql`delete from stats_logins where ip_hash like ${`test-${run}%`}`;
  });

  it("keeps one visit when the same tab reports it again", async () => {
    await recordView(view("reload", "stripe"), "linkedin.com", meta());
    await recordView(view("reload", "stripe"), "linkedin.com", meta());
    const rows = await find("reload");
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      path: "/",
      tag: "stripe",
      referrerHost: "linkedin.com",
      city: "Seattle",
      region: "WA",
      country: "US",
      networkName: `Testco ${run}`,
      networkDomain: `testco-${run}.com`,
      networkKind: "company",
      device: "desktop",
      events: [],
    });
    expect(rows[0].createdAt).toBeInstanceOf(Date);
  });

  it("saves a visit with no network", async () => {
    await recordView(view("nonet"), null, meta({ network: null, networkKind: "unknown", ipHash: null }));
    expect(await find("nonet")).toMatchObject([{ networkName: null, networkDomain: null, networkKind: "unknown" }]);
  });

  it("adds each click once", async () => {
    await recordView(view("clicks"), null, meta());
    await recordEvent(id("clicks"), "linkedin");
    await recordEvent(id("clicks"), "linkedin");
    await recordEvent(id("clicks"), "resume");
    expect((await find("clicks"))[0].events).toEqual(["linkedin", "resume"]);
  });

  it("ignores clicks for a visit it never saw", async () => {
    await recordEvent(id("ghost"), "resume");
    expect(await find("ghost")).toHaveLength(0);
  });

  it("stops saving after 30 visits an hour from one address", async () => {
    const ipHash = `test-${run}-busy`;
    for (let i = 0; i < 31; i++) await recordView(view(`busy-${i}`), null, meta({ ipHash }));
    const rows = (await listVisits(1000)).filter((row) => row.id.startsWith(id("busy-")));
    expect(rows).toHaveLength(30);
  });

  it("sums up companies and tags", async () => {
    const summary = await visitSummary();
    expect(summary.last7).toBeGreaterThanOrEqual(1);
    expect(summary.last30).toBeGreaterThanOrEqual(summary.last7);
    expect(summary.tags).toContainEqual({ tag: "stripe", visits: expect.any(Number) });
    expect(summary.companies.find((c) => c.name === `Testco ${run}`)?.visits).toBeGreaterThanOrEqual(1);
  });

  it("allows five sign-in attempts per address, even when they arrive together", async () => {
    const hash = `test-${run}-login`;
    const ids = await Promise.all(Array.from({ length: 8 }, () => reserveLoginAttempt(hash)));
    expect(ids.filter((id) => id !== null)).toHaveLength(5);
    expect(await reserveLoginAttempt(hash)).toBeNull();
    expect(await reserveLoginAttempt(`test-${run}-other`)).not.toBeNull();
  });

  it("gives the slot back after a successful sign-in", async () => {
    const hash = `test-${run}-clear`;
    const ids = [];
    for (let i = 0; i < 5; i++) ids.push(await reserveLoginAttempt(hash));
    expect(await reserveLoginAttempt(hash)).toBeNull();
    await clearLoginAttempt(ids[4]!);
    expect(await reserveLoginAttempt(hash)).not.toBeNull();
  });
  it("stops all sign-ins once the whole site has seen too many tries", async () => {
    const sql = db()!;
    const [{ count }] = await sql<{ count: number }[]>`select count(*)::int as count from stats_logins where created_at > now() - interval '15 minutes'`;
    const missing = Math.max(0, LOGIN_TRIES_SITE_WIDE - count);
    await sql`insert into stats_logins (ip_hash) select ${`test-${run}-crowd-`} || n from generate_series(1, ${missing}::int) n`;
    expect(await reserveLoginAttempt(`test-${run}-fresh`)).toBeNull();
    // A browser that signed in before still gets its own five tries, so a crowd can't lock Michael out.
    expect(await reserveLoginAttempt(`test-${run}-known`, true)).not.toBeNull();
  });

  it("stops saving visits once the whole site has had too many this hour", async () => {
    const sql = db()!;
    const [{ count }] = await sql<{ count: number }[]>`select count(*)::int as count from visits where created_at > now() - interval '1 hour'`;
    const missing = Math.max(0, VISITS_PER_HOUR_SITE_WIDE - count);
    await sql`
      insert into visits (id, path, network_kind, device, ip_hash)
      select ${`test-${run}-flood-`} || n, '/', 'unknown', 'desktop', ${`test-${run}-flood-`} || n from generate_series(1, ${missing}::int) n`;
    await recordView(view("after-flood"), null, meta({ ipHash: `test-${run}-newcomer` }));
    expect(await find("after-flood")).toHaveLength(0);
  });
});
