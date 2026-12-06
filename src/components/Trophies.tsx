"use client";

import { projects } from "@/data/portfolio";
import { boxFaces, iso } from "@/lib/iso";
import { focusRing } from "@/lib/styles";

/** Metal colours by place: top, left and right faces, plus the darker outline. */
const METAL = {
  "1st": { face: "#E8B13F", left: "#C9922A", right: "#A97818", edge: "#7A5610" },
  "3rd": { face: "#D39463", left: "#B5764A", right: "#93603B", edge: "#6B4228" },
} as const;

const W = 1.2;
const won = projects.filter((p) => p.award);

/** A trophy on an isometric plinth; first place stands on the taller one. */
function Trophy({ place }: { place: string }) {
  const m = METAL[place as keyof typeof METAL] ?? METAL["3rd"];
  const h = place === "1st" ? 1.1 : 0.7;
  const plinth = boxFaces(0, 0, 0, W, W, h);
  const top = iso([W / 2, W / 2, h]);
  const left = iso([0, W, 0]).x - 2;
  const right = iso([W, 0, 0]).x + 2;
  const bottom = iso([W, W, 0]).y + 2;
  const ceiling = iso([W / 2, W / 2, 1.1]).y - 74;
  return (
    <svg viewBox={`${left} ${ceiling} ${right - left} ${bottom - ceiling}`} className="w-full max-w-[150px]" aria-hidden>
      <g stroke="var(--edge)" strokeWidth={1} strokeLinejoin="round">
        <polygon points={plinth.left} fill="var(--block-left)" />
        <polygon points={plinth.right} fill="var(--block-right)" />
        <polygon points={plinth.top} fill="var(--block-top)" />
      </g>
      <g
        transform={`translate(${top.x} ${top.y})`}
        stroke={m.edge}
        strokeWidth={1.4}
        strokeLinejoin="round"
        className="transition-transform duration-300 ease-out motion-safe:group-hover:-translate-y-1.5"
      >
        {/* Base, stem, then the cup with its handles. */}
        <path d="M-14 0 L14 0 L11 -6 L-11 -6 Z" fill={m.right} />
        <rect x={-4} y={-20} width={8} height={14} fill={m.left} />
        <path d="M-18 -58 L18 -58 L16 -36 Q14 -22 0 -21 Q-14 -22 -16 -36 Z" fill={m.face} />
        <path d="M-17 -52 Q-28 -52 -26 -42 Q-24 -34 -15 -34" fill="none" stroke={m.left} strokeWidth={3.5} />
        <path d="M17 -52 Q28 -52 26 -42 Q24 -34 15 -34" fill="none" stroke={m.left} strokeWidth={3.5} />
        <path d="M-12 -53 L-11 -40" stroke="#fff" strokeOpacity={0.6} strokeWidth={2.5} strokeLinecap="round" />
        <text
          x={0}
          y={-38}
          textAnchor="middle"
          stroke="none"
          fill={m.edge}
          className="font-label text-[11px] font-bold"
        >
          {place}
        </text>
      </g>
    </svg>
  );
}

/** Hackathon wins, each on its own plinth. Choosing one opens that project above. */
export function Trophies() {
  if (won.length === 0) return null;
  const open = (id: string) => {
    window.dispatchEvent(new CustomEvent("portfolio:open-project", { detail: id }));
    document.getElementById("projects")?.scrollIntoView({ block: "start" });
  };
  return (
    <section id="wins" aria-labelledby="wins-title" className="mx-auto mt-20 max-w-7xl scroll-mt-16 px-5 sm:mt-24 sm:px-8">
      <div className="grid gap-10 border-t border-line pt-20 sm:pt-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.3fr)] lg:gap-16">
        <div>
          <h2 id="wins-title" className="text-4xl font-semibold leading-none tracking-[-0.01em] sm:text-5xl">
            Trophy shelf
          </h2>
          <p className="mt-4 max-w-[34ch] text-lg leading-relaxed text-ink-2">Hackathons where we placed. Pick one to see the project.</p>
        </div>
        <ul className="grid grid-cols-1 gap-10 min-[480px]:grid-cols-3 min-[480px]:items-end">
          {won.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => open(p.id)}
                className={`group flex w-full flex-col items-center text-center ${focusRing}`}
              >
                <Trophy place={p.award!.place} />
                <span className="mt-4 text-lg font-semibold leading-tight text-ink group-hover:underline group-hover:decoration-line group-hover:underline-offset-4">
                  {p.title}
                </span>
                <span className="mt-1 text-[14px] leading-snug text-ink-2">
                  {p.award!.place} place, {p.award!.event}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
