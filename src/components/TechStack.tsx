"use client";

import { motion } from "motion/react";
import { useEffect, useRef } from "react";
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
import { skills } from "@/data/portfolio";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";

/** Brand marks from Simple Icons (CC0). AWS and SQL aren't in the library, so they get lettered tiles. */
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
const LETTERED = new Set(["AWS", "SQL"]);

const tools = skills.flatMap((g) => g.items);
const tiles = tools.filter((t) => ICONS[t] || LETTERED.has(t));
const rest = tools.filter((t) => !ICONS[t] && !LETTERED.has(t));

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

/** How far (px) the cursor's ripple reaches, how much a tile grows, and how far it leans away. */
const REACH = 150;
const GROW = 0.32;
const LEAN = 9;

export function TechStack() {
  const area = useRef<HTMLUListElement | null>(null);
  const faces = useRef<(HTMLSpanElement | null)[]>([]);
  const reduce = usePrefersReducedMotion();

  // The ripple: tiles near the cursor swell and lean away from it, like a bubble moving through.
  useEffect(() => {
    const el = area.current;
    if (!el || reduce) return;
    let frame = 0;
    let pointer: { x: number; y: number } | null = null;
    const paint = () => {
      frame = 0;
      for (const face of faces.current) {
        if (!face) continue;
        if (!pointer) {
          face.style.transform = "";
          continue;
        }
        const r = face.getBoundingClientRect();
        // Measure from the tile's resting centre, so its own movement doesn't feed back.
        const cx = r.left + r.width / 2 - (Number(face.dataset.dx) || 0);
        const cy = r.top + r.height / 2 - (Number(face.dataset.dy) || 0);
        const dx = cx - pointer.x;
        const dy = cy - pointer.y;
        const d = Math.hypot(dx, dy) || 1;
        const k = Math.max(0, 1 - d / REACH);
        const ease = k * k * (3 - 2 * k);
        const ox = (dx / d) * LEAN * ease;
        const oy = (dy / d) * LEAN * ease;
        face.dataset.dx = String(ox);
        face.dataset.dy = String(oy);
        face.style.transform = `translate(${ox}px, ${oy}px) scale(${1 + GROW * ease})`;
      }
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pointer = { x: e.clientX, y: e.clientY };
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const leave = () => {
      pointer = null;
      for (const face of faces.current) if (face) face.dataset.dx = face.dataset.dy = "0";
      if (!frame) frame = requestAnimationFrame(paint);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(frame);
    };
  }, [reduce]);

  return (
    <section id="stack" aria-labelledby="stack-title" className="border-t border-line">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.3fr)] lg:gap-16">
        <div>
          <h2 id="stack-title" className="text-4xl font-semibold leading-none tracking-[-0.01em] sm:text-5xl">
            What I build with
          </h2>
          <p className="mt-4 max-w-[34ch] text-lg leading-relaxed text-ink-2">
            Run your cursor over them, or pick one up and throw it.
          </p>
        </div>

        <div>
          <ul ref={area} className="grid grid-cols-4 gap-x-3 gap-y-6 py-2 sm:grid-cols-6 xl:grid-cols-7">
            {tiles.map((tool, i) => (
              <li key={tool} className="flex justify-center">
                <motion.div
                  drag={!reduce}
                  dragConstraints={area}
                  dragElastic={0.6}
                  dragSnapToOrigin
                  whileDrag={{ scale: 1.15, zIndex: 20 }}
                  className="relative flex w-full cursor-grab touch-none flex-col items-center gap-2 text-center active:cursor-grabbing"
                >
                  <span
                    ref={(el) => {
                      faces.current[i] = el;
                    }}
                    className="flex flex-col items-center gap-2 transition-transform duration-200 ease-out will-change-transform"
                  >
                    <span className="grid size-12 place-items-center rounded-[8px] border border-line bg-white shadow-[0_2px_6px_rgba(20,33,61,0.08)]">
                      <Mark tool={tool} />
                    </span>
                    <span className="text-[13px] leading-tight text-ink-2">{tool}</span>
                  </span>
                </motion.div>
              </li>
            ))}
          </ul>
          {rest.length > 0 && <p className="mt-6 text-[15px] text-ink-2">Also: {rest.join(", ")}.</p>}
        </div>
      </div>
    </section>
  );
}
