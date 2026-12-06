import { siMeta, type SimpleIcon } from "simple-icons";
import { experience } from "@/data/portfolio";
import { boxFaces } from "@/lib/iso";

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
      className={`grid place-items-center overflow-hidden rounded-[6px] border border-line bg-white size-10`}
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

/** The summary with its key result in ink and semibold, so a skimmer catches it. */
function Highlighted({ text, part }: { text: string; part?: string }) {
  const at = part ? text.indexOf(part) : -1;
  if (!part || at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <strong className="font-semibold text-ink">{part}</strong>
      {text.slice(at + part.length)}
    </>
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
            From a VR prototype at Meta in high school to release tooling at Zoox today.
          </p>
        </div>

        <div className="relative">
          {/* The road: a lane strip with a dashed centre line, running behind every stop. */}
          <span aria-hidden className="absolute bottom-4 left-[15px] top-4 w-[10px] bg-road" />
          <span
            aria-hidden
            className="absolute bottom-4 left-[19.5px] top-4 border-l border-dashed border-[var(--road-mark)]"
          />

          <ol className="relative">
            {experience.map((job) =>
              job.highSchool ? (
                <li key={job.company} className="relative grid grid-cols-[40px_minmax(0,1fr)] items-center gap-x-4 sm:gap-x-6">
                  <div className="relative py-3">
                    {LOGOS[job.company] ? <LogoTile mark={LOGOS[job.company]} /> : <Depot />}
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-0.5 border-b border-line py-3 [li:last-child_&]:border-0">
                    <h3 className="text-[17px] font-semibold leading-snug">
                      {job.company}
                      <span className="font-normal text-ink-2"> · {job.role}</span>
                    </h3>
                    <p className="text-[14px] text-ink-2">{job.dates} · High school</p>
                  </div>
                </li>
              ) : (
                <li key={job.company} className="relative grid grid-cols-[40px_minmax(0,1fr)] gap-x-4 sm:gap-x-6">
                  <div className="relative pt-5">
                    {LOGOS[job.company] ? <LogoTile mark={LOGOS[job.company]} /> : <Depot current={job.current} />}
                  </div>
                  <div className="border-b border-line py-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                      <h3 className="flex items-baseline gap-x-3 text-xl font-semibold leading-tight sm:text-2xl">
                        {job.company}
                        {job.current && (
                          <span className="font-label text-[12px] font-semibold uppercase tracking-[0.14em] text-signal-ink">Now</span>
                        )}
                      </h3>
                      <p className="text-[14px] text-ink-2">{job.dates}</p>
                    </div>
                    <p className="mt-1 text-[16px] text-ink">
                      {job.role}
                      <span className="text-ink-2"> · {job.location}</span>
                    </p>
                    <p className="mt-2.5 max-w-[64ch] text-[15px] leading-relaxed text-ink-2">
                      <Highlighted text={job.summary} part={job.highlight} />
                    </p>
                  </div>
                </li>
              ),
            )}
          </ol>
        </div>
      </div>
    </section>
  );
}
