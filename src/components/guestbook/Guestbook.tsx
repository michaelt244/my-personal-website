"use client";

import { useEffect, useRef, useState } from "react";
import { type Entry, readOwned } from "@/lib/guestbook";
import { primaryButton, secondaryButton } from "@/lib/styles";
import { Builder } from "./Builder";
import { Explorer } from "./Explorer";
import { Scene, type Status } from "./Scene";
import { PARK } from "./world";

/** The park on the page shows the newest few, spread out with room to breathe; the world to explore shows everyone. */
const IN_PARK = 12;

/** What this browser keeps: the ids of the figures it posted, so they show "(you)", and their edit keys. */
const MINE_KEY = "guestbook-mine";
const KEYS_KEY = "guestbook-keys";

function readStored() {
  try {
    return readOwned(localStorage.getItem(KEYS_KEY), localStorage.getItem(MINE_KEY));
  } catch {
    return { keys: {}, ids: [] };
  }
}

function store(keys: Record<number, string>, ids: Set<number>) {
  try {
    localStorage.setItem(KEYS_KEY, JSON.stringify(keys));
    localStorage.setItem(MINE_KEY, JSON.stringify([...ids].slice(-20)));
  } catch {
    // Private browsing can refuse storage; the figure just can't be edited after a reload.
  }
}

/** The guestbook section: a park of visitors' figures, the builder to add your own, and a bigger world to wander. */
export function Guestbook() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [mine, setMine] = useState<Set<number>>(() => new Set());
  const [keys, setKeys] = useState<Record<number, string>>({});
  const [building, setBuilding] = useState<"new" | "edit" | null>(null);
  const [notice, setNotice] = useState("");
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
        const owned = readStored();
        setKeys(owned.keys);
        setMine(new Set(owned.ids));
        setEntries(body.entries);
        setStatus("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("down");
      });
    return () => controller.abort();
  }, []);

  /** The newest figure this browser can still change, if any. */
  const editable = entries.find((e) => keys[e.id]);

  function greet(entry: Entry) {
    setBuilding(null);
    setAdded(entry.id);
    setGreeting(entry.id);
    window.clearTimeout(greetingTimer.current);
    greetingTimer.current = window.setTimeout(() => setGreeting(null), 4500);
  }

  function onPosted(entry: Entry, key: string) {
    const nextKeys = { ...keys, [entry.id]: key };
    const nextMine = new Set(mine).add(entry.id);
    setKeys(nextKeys);
    setMine(nextMine);
    store(nextKeys, nextMine);
    setEntries((list) => [entry, ...list.filter((e) => e.id !== entry.id)]);
    setNotice("");
    greet(entry);
  }

  function onSaved(entry: Entry) {
    setEntries((list) => list.map((e) => (e.id === entry.id ? entry : e)));
    setNotice("");
    greet(entry);
  }

  function onRemoved(id: number) {
    const nextKeys = { ...keys };
    delete nextKeys[id];
    const nextMine = new Set(mine);
    nextMine.delete(id);
    setKeys(nextKeys);
    setMine(nextMine);
    store(nextKeys, nextMine);
    setEntries((list) => list.filter((e) => e.id !== id));
    setBuilding(null);
    setNotice("Your figure left the park.");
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
            <button type="button" onClick={() => setBuilding("new")} disabled={status === "down"} className={`${primaryButton} disabled:opacity-60`}>
              Build yours
            </button>
            {editable && (
              <button type="button" onClick={() => setBuilding("edit")} className={secondaryButton}>
                Edit yours
              </button>
            )}
            <button type="button" onClick={() => setExploring(true)} disabled={status !== "ready"} className={`${secondaryButton} disabled:opacity-60`}>
              Explore the world
            </button>
          </div>
          <p role="status" className="mt-4 min-h-6 text-[15px] text-ink-2">
            {notice}
          </p>
        </div>
        <div>
          <Scene world={PARK} entries={entries} status={status} mine={mine} added={added} greeting={greeting} max={IN_PARK} label={`The newest ${IN_PARK} visitors, standing in the park`} />
          {entries.length > IN_PARK && (
            <p className="mt-3 text-center font-mono text-[12px] text-ink-2">
              the newest {IN_PARK} of {entries.length} ·{" "}
              <button type="button" onClick={() => setExploring(true)} className="-my-1.5 py-1.5 text-signal-ink underline underline-offset-2 hover:no-underline">
                see everyone
              </button>
            </p>
          )}
        </div>
      </div>
      {/* Keyed by what it is doing, so editing starts from the figure as it stands and a new one from scratch. */}
      <Builder
        key={building === "edit" && editable ? `edit-${editable.id}` : "new"}
        open={building !== null}
        editing={building === "edit" && editable ? { entry: editable, key: keys[editable.id] } : null}
        onClose={() => setBuilding(null)}
        onPosted={onPosted}
        onSaved={onSaved}
        onRemoved={onRemoved}
      />
      <Explorer open={exploring} onClose={() => setExploring(false)} entries={entries} status={status} mine={mine} />
    </section>
  );
}
