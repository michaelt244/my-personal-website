import type { Metadata } from "next";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { SignIn } from "@/components/stats/SignIn";
import { StatsTable } from "@/components/stats/StatsTable";
import { checkSession } from "@/lib/stats-crypto";
import { labelText } from "@/lib/styles";
import { listVisits, visitSummary } from "@/lib/visits-db";

/** Michael's private view of who visits the site. Hidden from search engines, behind a password. */

export const metadata: Metadata = {
  title: "Stats",
  robots: { index: false, follow: false, nocache: true },
};

export default function StatsPage({ searchParams }: PageProps<"/stats">) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-6xl flex-col gap-8 px-5 py-10 text-ink">
      <header className="flex flex-col gap-1">
        <p className={labelText}>Private</p>
        <h1 className="text-2xl font-semibold">Who&apos;s visiting</h1>
      </header>
      {/* The session lives in a cookie, so everything past this point is read per request. */}
      <Suspense fallback={<p className="text-sm text-ink/70">Loading…</p>}>
        <Gate searchParams={searchParams} />
      </Suspense>
      <footer className="mt-auto border-t border-line pt-4 text-xs text-ink/60">
        IP data by{" "}
        <a href="https://ipinfo.io" className="underline underline-offset-4">
          IPinfo
        </a>
      </footer>
    </main>
  );
}

/** True when the sign-in cookie is one the sign-in route signed and it hasn't expired. */
function signedIn(token: string | undefined) {
  const secret = process.env.STATS_SECRET;
  return Boolean(secret) && checkSession(token, secret!, Date.now());
}

async function Gate({ searchParams }: { searchParams: PageProps<"/stats">["searchParams"] }) {
  const token = (await cookies()).get("stats_session")?.value;
  // The session check reads the clock, so tell Next it belongs to the request, not the static shell.
  await io();
  if (!signedIn(token)) {
    const { error } = await searchParams;
    return <SignIn error={typeof error === "string" ? error : undefined} />;
  }
  return <Visits />;
}

async function Visits() {
  let data;
  try {
    data = await Promise.all([listVisits(), visitSummary()]);
  } catch (error) {
    console.error("stats failed to load", error);
    return <p role="alert" className="text-sm text-alert">Couldn&apos;t load visits. Try again in a bit.</p>;
  }
  const [visits, summary] = data;
  // Only what the table shows goes to the browser.
  const rows = visits.map((visit) => ({
    id: visit.id,
    createdAt: visit.createdAt.toISOString(),
    referrerHost: visit.referrerHost,
    tag: visit.tag,
    city: visit.city,
    region: visit.region,
    country: visit.country,
    networkName: visit.networkName,
    networkKind: visit.networkKind,
    device: visit.device,
    events: visit.events,
  }));
  return (
    <>
      <section aria-label="Summary" className="grid gap-6 sm:grid-cols-3">
        <div>
          <h2 className={labelText}>Visits</h2>
          <p className="mt-1 text-3xl font-semibold">{summary.last7}</p>
          <p className="text-sm text-ink/70">in the last 7 days, {summary.last30} in the last 30</p>
        </div>
        <TopList title="Companies (30 days)" empty="None yet" items={summary.companies.map((c) => [c.name, c.visits])} />
        <TopList title="Tags (30 days)" empty="No ?r= links opened yet" items={summary.tags.map((t) => [`?r=${t.tag}`, t.visits])} />
      </section>
      <StatsTable rows={rows} />
    </>
  );
}

function TopList({ title, empty, items }: { title: string; empty: string; items: [string, number][] }) {
  return (
    <div>
      <h2 className={labelText}>{title}</h2>
      {items.length === 0 ? (
        <p className="mt-1 text-sm text-ink/70">{empty}</p>
      ) : (
        <ol className="mt-1 flex flex-col gap-0.5 text-sm">
          {items.map(([name, count]) => (
            <li key={name} className="flex justify-between gap-4">
              <span className="truncate">{name}</span>
              <span className="font-mono text-ink/70">{count}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
