import { siMeta, type SimpleIcon } from "simple-icons";
import { experience } from "@/data/portfolio";
import { ChevronDown } from "lucide-react";
import { boxFaces } from "@/lib/iso";
import { focusRing } from "@/lib/styles";

/**
 * Company logos in their own colours, on a small white tile that sits on the road.
 * Meta comes from Simple Icons (CC0) in its brand colour; Wave's is its app icon. IBM
 * (rebus), NASA (meatball) and HFSV (emblem) are cropped from files Michael supplied;
 * Zoox's mark is drawn from the image he supplied.
 */
/** `fit` sizes an image inside the tile: "bleed" fills it, "zoom" crops built-in padding. */
type Mark = { icon: SimpleIcon; box: string } | { src: string; fit: "bleed" | "zoom" | "pad" };
const LOGOS: Record<string, Mark> = {
  // viewBox cropped to each mark's drawn bounds, so wide wordmarks keep their size.
  Meta: { icon: siMeta, box: "0 4 24 16" },
  "NASA Ames Research Center": { src: "/logos/nasa.png", fit: "bleed" },
  IBM: { src: "/logos/ibm.svg", fit: "bleed" },
  Zoox: { src: "/logos/zoox.svg", fit: "bleed" },
  "Hispanic Foundation of Silicon Valley": { src: "/logos/hfsv-mark.svg", fit: "pad" },
  Wave: { src: "/logos/wave.png", fit: "zoom" },
};

function LogoTile({ mark }: { mark: Mark }) {
  return (
    <span
      aria-hidden
      className={`grid place-items-center overflow-hidden rounded-[6px] border border-line bg-white size-[32px]`}
    >
      {"icon" in mark ? (
        <svg viewBox={mark.box} className="w-[74%]" style={{ fill: `#${mark.icon.hex}` }}>
          <path d={mark.icon.path} />
        </svg>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={mark.src} alt="" className={
            mark.fit === "bleed" ? "size-full object-cover" : mark.fit === "zoom" ? "size-full scale-[1.45] object-contain" : "w-[88%] object-contain"
          } />
      )}
    </span>
  );
}

const DEPOT = boxFaces(0, 0, 0, 0.7, 0.7, 0.55);

/** A small isometric block marking one stop on the road. */
function Depot({ current }: { current?: boolean }) {
  const fill = current
    ? ["var(--signal)", "var(--signal-left)", "var(--signal-right)"]
    : ["var(--block-top)", "var(--block-left)", "var(--block-right)"];
  return (
    <svg viewBox="-22 -17 44 42" className="h-[30px] w-[32px]" aria-hidden>
      <g stroke="var(--edge)" strokeWidth={1} strokeLinejoin="round">
        <polygon points={DEPOT.left} fill={fill[1]} />
        <polygon points={DEPOT.right} fill={fill[2]} />
        <polygon points={DEPOT.top} fill={fill[0]} />
      </g>
    </svg>
  );
}

export function Route() {
  return (
    <section
      id="experience"
      aria-labelledby="experience-title"
      className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28"
    >
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.3fr)] lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 id="experience-title" className="text-4xl font-semibold leading-none tracking-[-0.01em] sm:text-5xl">
            Where I&apos;ve been
          </h2>
          <p className="mt-4 max-w-[34ch] text-lg leading-relaxed text-ink-2">
            From a VR prototype at Meta in high school to release tooling at Zoox today. Open any stop for the details.
          </p>
        </div>

        <div className="relative">
          {/* The road: a lane strip with a dashed centre line, running behind every stop. */}
          <span aria-hidden className="absolute bottom-4 left-[11px] top-4 w-[10px] bg-road" />
          <span
            aria-hidden
            className="absolute bottom-4 left-[15.5px] top-4 border-l border-dashed border-[var(--road-mark)]"
          />

          <ol className="relative">
            {experience.map((job) => (
              <li key={job.company} className="relative grid grid-cols-[32px_minmax(0,1fr)] gap-x-5 sm:gap-x-7">
                <div className="relative pt-4">
                  {LOGOS[job.company] ? <LogoTile mark={LOGOS[job.company]} /> : <Depot current={job.current} />}
                </div>
                <details open={job.current} className="group border-b border-line [li:last-child_&]:border-0">
                  <summary
                    className={`flex cursor-pointer list-none flex-col gap-1 py-4 [&::-webkit-details-marker]:hidden ${focusRing}`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                      <div className="flex items-baseline gap-x-3">
                        <h3 className="text-xl font-semibold leading-tight sm:text-2xl">{job.company}</h3>
                        {job.current && (
                          <span className="font-label text-[12px] font-semibold uppercase tracking-[0.14em] text-signal-ink">Now</span>
                        )}
                      </div>
                      <span className="text-[14px] text-ink-2">
                        {job.dates}
                        {job.highSchool && <span> · High school</span>}
                      </span>
                    </div>
                    <span className="text-[16px] text-ink">
                      {job.role}
                      <span className="text-ink-2"> · {job.location}</span>
                    </span>
                    <span className="flex items-start justify-between gap-4 text-[15px] leading-relaxed text-ink-2">
                      <span className="max-w-[60ch]">{job.line}</span>
                      <ChevronDown aria-hidden className="mt-1 size-4 shrink-0 text-ink-2 transition-transform group-open:rotate-180" />
                    </span>
                  </summary>
                  <div className="pb-5">
                    <p className="max-w-[60ch] leading-relaxed text-ink-2">{job.summary}</p>
                    <p className="mt-2 text-[14px] text-ink-2">
                      <span className="sr-only">Tools: </span>
                      {job.tags.join(" · ")}
                    </p>
                  </div>
                </details>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
