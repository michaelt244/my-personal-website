"use client";

import { motion } from "motion/react";
import { useRef, useState } from "react";
import {
  siArgo,
  siCplusplus,
  siDocker,
  siFastapi,
  siGit,
  siJavascript,
  siLangchain,
  siLinux,
  siModelcontextprotocol,
  siNodedotjs,
  siNvidia,
  siOpenjdk,
  siPostgresql,
  siPython,
  siPytorch,
  siReact,
  siRedis,
  siTypescript,
  siUltralytics,
  type SimpleIcon,
} from "simple-icons";
import { experience, projects, skills } from "@/data/portfolio";
import { focusRing } from "@/lib/styles";

/** Brand marks from Simple Icons (CC0). AWS isn't in the library, so it gets a lettered tile. */
const ICONS: Record<string, SimpleIcon> = {
  Python: siPython,
  "C++": siCplusplus,
  Java: siOpenjdk,
  JavaScript: siJavascript,
  TypeScript: siTypescript,
  FastAPI: siFastapi,
  "Node.js": siNodedotjs,
  React: siReact,
  PostgreSQL: siPostgresql,
  Redis: siRedis,
  Docker: siDocker,
  ArgoCD: siArgo,
  Linux: siLinux,
  Git: siGit,
  PyTorch: siPytorch,
  TensorRT: siNvidia,
  YOLOv8: siUltralytics,
  MCP: siModelcontextprotocol,
  LangChain: siLangchain,
};
const LETTERED = new Set(["AWS"]);

const tools = skills.flatMap((g) => g.items);
const tiles = tools.filter((t) => ICONS[t] || LETTERED.has(t));
const rest = tools.filter((t) => !ICONS[t] && !LETTERED.has(t));

/** "PostgreSQL" should find "Supabase Postgres", "React" should find "React Native". */
const matches = (tool: string, used: string) => {
  const a = tool.toLowerCase();
  const b = used.toLowerCase();
  if (a === "postgresql") return b.includes("postgres");
  return b === a || b.startsWith(`${a} `);
};

function usedIn(tool: string) {
  return {
    projects: projects.filter((p) => p.stack.some((s) => matches(tool, s))),
    jobs: experience.filter((e) => e.tags.some((s) => matches(tool, s))),
  };
}

/** Ask the project stage to open a project, then bring it into view. */
function openProject(id: string) {
  window.dispatchEvent(new CustomEvent("portfolio:open-project", { detail: id }));
  document.getElementById("projects")?.scrollIntoView({ block: "start" });
}

function Mark({ tool }: { tool: string }) {
  const icon = ICONS[tool];
  return icon ? (
    <svg viewBox="0 0 24 24" className="size-6" style={{ fill: `#${icon.hex}` }} aria-hidden>
      <path d={icon.path} />
    </svg>
  ) : (
    <span aria-hidden className="font-label text-[13px] font-bold tracking-[0.04em] text-[#232F3E]">
      {tool}
    </span>
  );
}

export function TechStack() {
  const [picked, setPicked] = useState<string | null>(null);
  const dragged = useRef(false);
  const area = useRef<HTMLUListElement | null>(null);
  const use = picked ? usedIn(picked) : null;

  return (
    <section id="stack" aria-labelledby="stack-title" className="border-t border-line">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.3fr)] lg:gap-16">
        <div>
          <h2 id="stack-title" className="text-4xl font-semibold leading-none tracking-[-0.01em] sm:text-5xl">
            What I build with
          </h2>
          <p className="mt-4 max-w-[34ch] text-lg leading-relaxed text-ink-2">
            Pick one to see where I used it. They also drag, if you want to move things around.
          </p>
        </div>

        <div>
          <ul ref={area} className="grid grid-cols-4 gap-x-3 gap-y-5 sm:grid-cols-6 xl:grid-cols-7">
            {tiles.map((tool) => {
              const on = picked === tool;
              return (
                <li key={tool} className="flex justify-center">
                  <motion.button
                    type="button"
                    drag
                    dragConstraints={area}
                    dragElastic={0.6}
                    dragSnapToOrigin
                    whileDrag={{ scale: 1.12, zIndex: 20 }}
                    onDragStart={() => {
                      dragged.current = true;
                    }}
                    onClick={() => {
                      // A drag ends with a click; only a real click picks the tool.
                      if (dragged.current) {
                        dragged.current = false;
                        return;
                      }
                      setPicked(on ? null : tool);
                    }}
                    aria-pressed={on}
                    className={`relative flex w-full cursor-grab touch-none flex-col items-center gap-2 rounded-[8px] py-1 text-center active:cursor-grabbing ${focusRing}`}
                  >
                    <span
                      className={`grid size-12 place-items-center rounded-[8px] border bg-white shadow-[0_2px_6px_rgba(20,33,61,0.08)] transition-colors ${
                        on ? "border-signal-ink ring-2 ring-signal-ink/30" : "border-line"
                      }`}
                    >
                      <Mark tool={tool} />
                    </span>
                    <span className={`text-[13px] leading-tight ${on ? "font-semibold text-ink" : "text-ink-2"}`}>{tool}</span>
                  </motion.button>
                </li>
              );
            })}
          </ul>
          {rest.length > 0 && <p className="mt-6 text-[15px] text-ink-2">Also: {rest.join(", ")}.</p>}

          <div aria-live="polite" className="mt-6 min-h-[5.5rem] border-t border-line pt-4">
            {picked && use ? (
              use.projects.length + use.jobs.length > 0 ? (
                <div className="space-y-2 text-[15px] leading-relaxed">
                  {use.jobs.length > 0 && (
                    <p className="text-ink-2">
                      <span className="font-semibold text-ink">{picked}</span> at work:{" "}
                      {use.jobs.map((j) => j.company).join(", ")}.
                    </p>
                  )}
                  {use.projects.length > 0 && (
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-ink-2">
                      <span>
                        <span className="font-semibold text-ink">{picked}</span> in projects:
                      </span>
                      {use.projects.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => openProject(p.id)}
                          className={`font-medium text-signal-ink underline decoration-signal-ink/40 underline-offset-4 hover:decoration-signal-ink ${focusRing}`}
                        >
                          {p.title}
                        </button>
                      ))}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-[15px] text-ink-2">
                  <span className="font-semibold text-ink">{picked}</span> isn&apos;t in the projects shown here, but
                  it&apos;s one I use.
                </p>
              )
            ) : (
              <p className="text-[15px] text-ink-2">Nothing picked yet.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
