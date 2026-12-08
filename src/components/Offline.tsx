"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { projects } from "@/data/portfolio";
import { PhotoStack, type Photo } from "./PhotoStack";
import { Prompt, Terminal, TERM } from "./Terminal";

type Tab = { name: string; lines: string[]; photos: Photo[] };

const photo = (file: string, alt: string, caption: string): Photo => ({ src: `/offline/${file}.jpg`, alt, caption });

/**
 * `cat ~/offline.md`: life outside work, one tab each. Lines and captions stick to what the
 * photos show and what Michael has said; add a tab by adding an entry.
 */
export const TABS: Tab[] = [
  {
    name: "fishing",
    lines: ["Piers and ponds around the Bay."],
    photos: [
      photo("fishing-pier", "A fishing rod propped on a pier railing at night", "Night on the pier"),
      photo("fishing-crab", "Michael on a pier at night, holding a crab", "Night on the pier, with a crab"),
      photo("fishing-pond", "Fishing from a wooden walkway over a green pond", "Pond day"),
    ],
  },
  {
    name: "austin",
    lines: ["Where I spent my IBM internship."],
    photos: [
      photo("austin-race", "Race cars rounding a corner at a racetrack", "Race day"),
      photo("austin-bobathon-sign", "Michael in front of a glowing ATX Bobathon sign", "ATX Bobathon"),
      photo("austin-ibm", "The IBM sign above a revolving door", "IBM Austin"),
      photo("austin-ibm-car", "A red race car simulator on display at IBM", "The race sim at IBM"),
      photo("austin-concert", "A packed arena concert under pink lights", "Concert night"),
      photo("austin-climbing", "Michael and friends at a climbing gym", "Climbing with friends"),
      photo("austin-dinner", "Michael and friends around a dinner table", "Dinner with friends"),
    ],
  },
  {
    name: "hackathons",
    lines: projects
      .filter((p) => p.award)
      .map(({ title, award }) =>
        award!.event.startsWith(title)
          ? `${award!.place} place · ${award!.event}`
          : `${award!.place} place · ${title} · ${award!.event}`,
      ),
    photos: [
      photo("hack-bobathon-team", "The Bob Brain team holding small Bob robot figures", "Team Bob Brain, 3rd at the Austin Bobathon"),
      photo("hack-bobathon-stage", "The Bob Brain team presenting in front of a big screen", "Pitching Bob Brain"),
      photo("hack-catch-demo", "Demoing Catch's fall alert at a Santa Clara University podium", "Demoing Catch"),
      photo("hack-visionagents", "Michael and teammates holding up Vision Agents shirts", "With the Vision Agents team"),
    ],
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
    <Terminal title="michaelt244: ~/offline.md" name="offline">
      <div className="grid gap-8 sm:grid-cols-[minmax(0,1fr)_240px] sm:gap-12">
        <div>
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
          <ul
            id="offline-panel"
            role="tabpanel"
            aria-labelledby={`offline-tab-${i}`}
            className="mt-5 space-y-2 font-mono text-[14px] leading-relaxed"
          >
            {tab.lines.map((l) => (
              <li key={l}>
                <span style={{ color: TERM.dim }}>- </span>
                {l}
              </li>
            ))}
          </ul>
        </div>
        {/* Keyed by tab so each tab's stack starts on its first photo. */}
        <PhotoStack key={tab.name} photos={tab.photos} sizes="240px" className="mx-auto w-full max-w-[240px]" />
      </div>
    </Terminal>
  );
}
