import { siMeta, siNasa, type SimpleIcon } from "simple-icons";
import { experience } from "@/data/portfolio";
import { boxFaces } from "@/lib/iso";
import { labelText } from "@/lib/styles";

/**
 * Company logos in their own colours, on a small white tile that sits on the road.
 * Meta and NASA come from Simple Icons (CC0) with their brand colours; Wave's is its
 * app icon. Companies without a logo file yet keep the road's block marker.
 */
type Mark = { icon: SimpleIcon; box: string } | { src: string };
const LOGOS: Record<string, Mark> = {
  // viewBox cropped to each mark's drawn bounds, so wide wordmarks keep their size.
  Meta: { icon: siMeta, box: "0 4 24 16" },
  "NASA Ames Research Center": { icon: siNasa, box: "0 8.6 24 6.8" },
  Wave: { src: "/logos/wave.png" },
};

function LogoTile({ mark, small }: { mark: Mark; small?: boolean }) {
  return (
    <span
      aria-hidden
      className={`grid place-items-center overflow-hidden rounded-[6px] border border-line bg-white ${small ? "size-[26px]" : "size-[32px]"}`}
    >
      {"icon" in mark ? (
        <svg viewBox={mark.box} className={mark.icon === siNasa ? "w-[88%]" : "w-[74%]"} style={{ fill: `#${mark.icon.hex}` }}>
          <path d={mark.icon.path} />
        </svg>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={mark.src} alt="" className="size-full scale-[1.45] object-contain" />
      )}
    </span>
  );
}

const college = experience.filter((e) => !e.highSchool);
const earlier = experience.filter((e) => e.highSchool);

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
            From data pipelines at a Bay Area nonprofit to release tooling at Zoox today.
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
          {college.map((job) => (
            <li key={job.company} className="relative grid grid-cols-[32px_minmax(0,1fr)] gap-x-5 pt-10 first:pt-0 sm:gap-x-7">
              <div className="relative pt-0.5">
                {LOGOS[job.company] ? <LogoTile mark={LOGOS[job.company]} /> : <Depot current={job.current} />}
              </div>
              <div className="border-b border-line pb-10 [li:last-child_&]:border-0 [li:last-child_&]:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <h3 className="flex flex-wrap items-center gap-x-2.5 text-2xl font-semibold leading-tight sm:text-[1.75rem]">
                    {job.company}
                    {job.current && (
                      <span className="ml-3 align-middle font-label text-[12px] font-semibold uppercase tracking-[0.14em] text-signal-ink">
                        Now
                      </span>
                    )}
                  </h3>
                  <p className="text-[15px] text-ink-2">{job.dates}</p>
                </div>
                <p className="mt-1 text-[17px] text-ink">
                  {job.role}
                  <span className="text-ink-2"> · {job.location}</span>
                </p>
                <p className="mt-4 max-w-[68ch] leading-relaxed text-ink-2">{job.summary}</p>
                <p className="mt-3 text-[14px] text-ink-2">
                  <span className="sr-only">Tools: </span>
                  {job.tags.join(" · ")}
                </p>
              </div>
            </li>
          ))}
          </ol>

          <div className="relative mt-14 pl-[52px] sm:pl-[60px]">
            <h3 className={`${labelText} text-ink-2`}>In high school</h3>
            <ul className="mt-3">
              {earlier.map((job) => (
                <li key={job.company} className="flex items-start gap-3 border-t border-line py-4 last:border-b">
                  {LOGOS[job.company] && <LogoTile mark={LOGOS[job.company]} small />}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-6">
                      <p className="text-lg font-semibold leading-snug">
                        {job.company}
                        <span className="font-normal text-ink-2"> · {job.role}</span>
                      </p>
                      <p className="text-[14px] text-ink-2">{job.dates}</p>
                    </div>
                    <p className="mt-1 max-w-[68ch] text-[15px] leading-relaxed text-ink-2">{job.summary}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
