"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent } from "react";
import { projects } from "@/data/portfolio";
import { Prompt, Terminal, TERM } from "./Terminal";

type Tab = { name: string; lines: string[]; photo?: { src: string; alt: string; w: number; h: number } };

/**
 * `cat ~/offline.md`: the things outside work, one tab each. Only lines Michael has said
 * himself go here. Add a tab by adding an entry.
 */
const TABS: Tab[] = [
  {
    name: "fishing",
    lines: ["Out on a pier at night."],
    photo: { src: "/me-crab.jpg", alt: "Michael on a pier at night, holding a crab", w: 800, h: 1000 },
  },
  { name: "soccer", lines: ["Pickup games around campus."] },
  {
    name: "hackathons",
    lines: projects
      .filter((p) => p.award)
      .map(({ title, award }) =>
        award!.event.startsWith(title)
          ? `${award!.place} place · ${award!.event}`
          : `${award!.place} place · ${title} · ${award!.event}`,
      ),
  },
];

export function Offline() {
  const [i, setI] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const tab = TABS[i];
  const go = (n: number) => {
    const next = (n + TABS.length) % TABS.length;
    setI(next);
    tabs.current[next]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") go(i + 1);
    else if (e.key === "ArrowLeft") go(i - 1);
  };

  return (
    <Terminal title="michaelt244: ~/offline.md">
      <Prompt>cat ~/offline.md</Prompt>
      <div role="tablist" aria-label="Offline" onKeyDown={onKey} className="mt-4 flex flex-wrap gap-2">
        {TABS.map((t, k) => (
          <button
            key={t.name}
            ref={(el) => {
              tabs.current[k] = el;
            }}
            id={`offline-tab-${k}`}
            role="tab"
            type="button"
            aria-selected={k === i}
            aria-controls="offline-panel"
            tabIndex={k === i ? 0 : -1}
            onClick={() => setI(k)}
            className="rounded-[4px] border px-3 py-1 font-mono text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5CC8B8]"
            style={
              k === i
                ? { background: TERM.prompt, borderColor: TERM.prompt, color: TERM.bg }
                : { borderColor: "#24314D", color: TERM.dim }
            }
          >
            {t.name}
          </button>
        ))}
      </div>
      <div
        id="offline-panel"
        role="tabpanel"
        aria-labelledby={`offline-tab-${i}`}
        className="mt-5 flex min-h-[7rem] flex-col gap-5 sm:flex-row sm:items-start"
      >
        <ul className="flex-1 space-y-2 font-mono text-[14px] leading-relaxed">
          {tab.lines.map((l) => (
            <li key={l}>
              <span style={{ color: TERM.dim }}>- </span>
              {l}
            </li>
          ))}
        </ul>
        {tab.photo && (
          <Image
            src={tab.photo.src}
            alt={tab.photo.alt}
            width={tab.photo.w}
            height={tab.photo.h}
            sizes="160px"
            className="w-[160px] rounded-[4px] border-2 border-[#E6EBF2]"
          />
        )}
      </div>
    </Terminal>
  );
}
