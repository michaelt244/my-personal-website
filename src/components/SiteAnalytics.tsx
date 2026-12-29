"use client";

import { Analytics } from "@vercel/analytics/next";
import { keepAnalyticsEvent } from "@/lib/visits";

/**
 * Vercel Web Analytics: the big-picture numbers in Vercel's dashboard. Page views from
 * Michael's own browser and from /stats are dropped before they're sent.
 */
export function SiteAnalytics() {
  return <Analytics beforeSend={(event) => (keepAnalyticsEvent(event.url, document.cookie) ? event : null)} />;
}
