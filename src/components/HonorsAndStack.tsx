import {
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
  siArgo,
  siTypescript,
  siUltralytics,
  type SimpleIcon,
} from "simple-icons";
import { clubs, honors, skills } from "@/data/portfolio";
import { boxFaces } from "@/lib/iso";

/** Brand marks from Simple Icons (CC0). Tools it doesn't carry get the yard's block. */
const STACK_ICONS: Record<string, SimpleIcon> = {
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

const BLOCK = boxFaces(0, 0, 0, 0.7, 0.7, 0.55);

function StackMark({ name }: { name: string }) {
  const icon = STACK_ICONS[name];
  return (
    <span aria-hidden className="grid size-11 place-items-center rounded-[8px] border border-line bg-white">
      {icon ? (
        <svg viewBox="0 0 24 24" className="size-6" style={{ fill: `#${icon.hex}` }}>
          <path d={icon.path} />
        </svg>
      ) : (
        <svg viewBox="-22 -17 44 42" className="h-[24px] w-[26px]">
          <g stroke="#14213D" strokeWidth={1.2} strokeLinejoin="round">
            <polygon points={BLOCK.left} fill="#D9DFE7" />
            <polygon points={BLOCK.right} fill="#C3CBD6" />
            <polygon points={BLOCK.top} fill="#FFFFFF" />
          </g>
        </svg>
      )}
    </span>
  );
}

/** Place markers drawn as the yard's diamond, filled for 1st, outlined for 3rd. */
function Mark({ medal }: { medal?: "gold" | "bronze" }) {
  if (!medal) return <span aria-hidden className="size-3" />;
  return (
    <svg viewBox="0 0 12 12" className="mt-1.5 size-3 shrink-0 text-signal-ink" aria-hidden>
      <path
        d="M6 0.75 11.25 6 6 11.25 0.75 6Z"
        fill={medal === "gold" ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.25"
      />
    </svg>
  );
}

export function HonorsAndStack() {
  return (
    <section
      id="recognition"
      aria-labelledby="recognition-title"
      className="border-t border-line"
    >
      <div className="mx-auto grid max-w-7xl gap-16 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 id="recognition-title" className="text-4xl font-semibold leading-none tracking-[-0.01em] sm:text-5xl">
            Recognition
          </h2>
          <ul className="mt-8">
            {honors.map((h) => (
              <li
                key={`${h.title}-${h.detail ?? ""}`}
                className="flex items-start gap-4 border-t border-line py-4 last:border-b"
              >
                <Mark medal={h.medal} />
                <div>
                  <p className="text-lg font-semibold leading-snug">{h.title}</p>
                  {h.detail && <p className="mt-0.5 text-ink-2">{h.detail}</p>}
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-ink-2">
            Member of {clubs.slice(0, -1).join(", ")} and {clubs[clubs.length - 1]}.
          </p>
        </div>

        <div>
          <h2 className="text-4xl font-semibold leading-none tracking-[-0.01em] sm:text-5xl">Tech stack</h2>
          <ul className="mt-8 grid grid-cols-3 gap-x-3 gap-y-6 border-t border-line pt-6 sm:grid-cols-4 xl:grid-cols-5">
            {skills.flatMap((g) => g.items).map((name) => (
              <li key={name} className="flex flex-col items-center gap-2 text-center">
                <StackMark name={name} />
                <span className="text-[14px] leading-tight text-ink">{name}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
