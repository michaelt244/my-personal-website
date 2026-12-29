"use client";

import { useEffect } from "react";
import { eventFor, optedOut, viewPayload, type VisitEvent } from "@/lib/visits";

/**
 * Tells /api/visit about this visit once the page is up, then about clicks on the resume,
 * LinkedIn, GitHub and email. Requests are fire and forget, so nothing here can slow the page.
 * A visit is one browser tab: its id lives in sessionStorage, never in a cookie.
 */

const KEY = "visit-id";

function tabId(): string | null {
  try {
    let id = sessionStorage.getItem(KEY);
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return null;
  }
}

function send(body: object) {
  // fetch with keepalive acts like a beacon (it survives the page closing) but, unlike
  // sendBeacon, lets BotID attach its proof that a real browser sent it.
  fetch("/api/visit", { method: "POST", body: JSON.stringify(body), keepalive: true }).catch(() => {
    // A blocked request just means one less row.
  });
}

/** Reports a click worth counting. The terminal's `open` and `mail` commands call this too. */
export function trackEvent(event: VisitEvent) {
  if (typeof window === "undefined" || optedOut(document.cookie)) return;
  const id = tabId();
  if (id) send({ kind: "event", id, event });
}

export function VisitTracker() {
  useEffect(() => {
    if (optedOut(document.cookie)) return;
    const id = tabId();
    if (!id) return;
    send(viewPayload(id, window.location, document.referrer));

    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[href]") : null;
      const event = link && eventFor(link.href, window.location.origin);
      if (event) trackEvent(event);
    };
    // Capture phase, so links that stop propagation still count; auxclick covers middle-clicks.
    document.addEventListener("click", onClick, true);
    document.addEventListener("auxclick", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("auxclick", onClick, true);
    };
  }, []);
  return null;
}
