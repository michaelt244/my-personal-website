"use client";

import { useEffect, useRef, useState } from "react";
import type { Entry } from "@/lib/guestbook";
import { primaryButton, secondaryButton } from "@/lib/styles";
import { Builder } from "./Builder";
import { Explorer } from "./Explorer";
import { Scene, type Status } from "./Scene";
import { PARK } from "./world";

/** Ids of the figures this browser posted, so they can be marked "(you)". */
const MINE_KEY = "guestbook-mine";

function readMine() {
  try {
    const ids = JSON.parse(localStorage.getItem(MINE_KEY) ?? "[]");
    return new Set<number>(Array.isArray(ids) ? ids.filter((id) => typeof id === "number") : []);
  } catch {
    return new Set<number>();
  }
}

/** The guestbook section: a park of visitors' figures, the builder to add your own, and a bigger world to wander. */
export function Guestbook() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [mine, setMine] = useState<Set<number>>(() => new Set());
  const [building, setBuilding] = useState(false);
  const [exploring, setExploring] = useState(false);
  const [added, setAdded] = useState<number | null>(null);
  // A new figure says its message for a few seconds after it lands.
  const [greeting, setGreeting] = useState<number | null>(null);
  const greetingTimer = useRef(0);

  useEffect(() => () => window.clearTimeout(greetingTimer.current), []);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/guestbook", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
      .then((body: { entries: Entry[] }) => {
        setMine(readMine());
        setEntries(body.entries);
        setStatus("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("down");
      });
    return () => controller.abort();
  }, []);

  function onAdded(entry: Entry) {
    setEntries((list) => [entry, ...list.filter((e) => e.id !== entry.id)]);
    setMine((ids) => {
      const next = new Set(ids).add(entry.id);
      try {
        localStorage.setItem(MINE_KEY, JSON.stringify([...next].slice(-20)));
      } catch {
        // Private browsing can refuse storage; the "(you)" mark just won't survive a reload.
      }
      return next;
    });
    setBuilding(false);
    setAdded(entry.id);
    setGreeting(entry.id);
    window.clearTimeout(greetingTimer.current);
    greetingTimer.current = window.setTimeout(() => setGreeting(null), 4500);
  }

  return (
    <section id="guestbook" aria-labelledby="guestbook-title" className="mx-auto mt-20 max-w-7xl scroll-mt-16 px-5 sm:mt-24 sm:px-8">
      <div className="grid gap-10 border-t border-line py-20 sm:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.3fr)] lg:gap-16">
        <div>
          <h2 id="guestbook-title" className="text-4xl font-semibold leading-none tracking-[-0.01em] sm:text-5xl">
            Guestbook
          </h2>
          <p className="mt-4 max-w-[34ch] text-lg leading-relaxed text-ink-2">
            Build a little figure, leave a message, and stand in the park with everyone who stopped by.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={() => setBuilding(true)} disabled={status === "down"} className={`${primaryButton} disabled:opacity-60`}>
              Build yours
            </button>
            <button type="button" onClick={() => setExploring(true)} disabled={status !== "ready"} className={`${secondaryButton} disabled:opacity-60`}>
              Explore the world
            </button>
          </div>
        </div>
        <Scene world={PARK} entries={entries} status={status} mine={mine} added={added} greeting={greeting} label="Visitors standing in the park" />
      </div>
      <Builder open={building} onClose={() => setBuilding(false)} onAdded={onAdded} />
      <Explorer open={exploring} onClose={() => setExploring(false)} entries={entries} status={status} mine={mine} />
    </section>
  );
}
