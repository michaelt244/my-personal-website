import postgres from "postgres";

/**
 * The site's Postgres connection, shared by the guestbook and the visit log. Locally that is a
 * Docker Postgres (DATABASE_URL in .env.local); live it is Neon, connected through Vercel's
 * integration, which names its variables with the GUESTBOOK_ prefix. Server only.
 */

export const databaseUrl = process.env.GUESTBOOK_DATABASE_URL ?? process.env.DATABASE_URL;

// Kept across hot reloads in development, so each edit doesn't open a new connection.
const cache = globalThis as unknown as { siteSql?: postgres.Sql };

export function db(): postgres.Sql | null {
  if (!databaseUrl) return null;
  // One connection per server instance; `prepare: false` suits Neon's pooled endpoint.
  cache.siteSql ??= postgres(databaseUrl, { max: 1, idle_timeout: 20, connect_timeout: 10, prepare: false, onnotice: () => {} });
  return cache.siteSql;
}
