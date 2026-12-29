"use client";

import { useState } from "react";
import { labelText } from "@/lib/styles";
import { formatPlace, formatSource, type NetworkKind, type VisitEvent } from "@/lib/visits";

/** One visit as the page sends it to the browser: the time as an ISO string, nothing it doesn't show. */
export type StatsRow = {
  id: string;
  createdAt: string;
  referrerHost: string | null;
  tag: string | null;
  city: string | null;
  region: string | null;
  country: string | null;
  networkName: string | null;
  networkKind: NetworkKind;
  device: "mobile" | "desktop";
  events: VisitEvent[];
};

const KIND_LABEL: Record<NetworkKind, string> = { company: "", isp: "home/mobile", cloud: "cloud/VPN", unknown: "" };

const time = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", dateStyle: "medium", timeStyle: "short" });

export function visibleRows(rows: StatsRow[], companiesOnly: boolean): StatsRow[] {
  return companiesOnly ? rows.filter((row) => row.networkKind === "company") : rows;
}

function NetworkCell({ row }: { row: StatsRow }) {
  if (!row.networkName) return <span className="text-ink/50">—</span>;
  if (row.networkKind === "company") return <strong className="font-semibold">{row.networkName}</strong>;
  return (
    <span>
      {row.networkName} {KIND_LABEL[row.networkKind] && <span className="text-ink/50">({KIND_LABEL[row.networkKind]})</span>}
    </span>
  );
}

export function StatsTable({ rows }: { rows: StatsRow[] }) {
  const [companiesOnly, setCompaniesOnly] = useState(false);
  const shown = visibleRows(rows, companiesOnly);
  return (
    <section aria-label="Visits" className="flex flex-col gap-3">
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={companiesOnly} onChange={(e) => setCompaniesOnly(e.target.checked)} />
        Companies only
      </label>
      {shown.length === 0 ? (
        <p className="text-sm text-ink/70">No visits yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-line">
                {["When (Pacific)", "Where", "Network", "Source", "Device", "Clicked"].map((heading) => (
                  <th key={heading} scope="col" className={`${labelText} py-2 pr-4 font-semibold`}>
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {shown.map((row) => (
                <tr key={row.id} className="border-b border-line/60 align-top">
                  <td className="whitespace-nowrap py-2 pr-4 font-mono text-[13px]">{time.format(new Date(row.createdAt))}</td>
                  <td className="py-2 pr-4">{formatPlace(row.city, row.region, row.country)}</td>
                  <td className="py-2 pr-4">
                    <NetworkCell row={row} />
                  </td>
                  <td className="py-2 pr-4 font-mono text-[13px]">{formatSource(row.tag, row.referrerHost)}</td>
                  <td className="py-2 pr-4">{row.device}</td>
                  <td className="py-2 pr-4">{row.events.join(", ") || <span className="text-ink/50">—</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
