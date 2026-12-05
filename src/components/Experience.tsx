import { experience } from "@/data/portfolio";
import { SectionHeading } from "./SectionHeading";

export function Experience() {
  return (
    <section id="experience" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-16">
      <SectionHeading eyebrow="Experience" title="Where I've" accent="been" />
      <ul className="grid gap-4">
        {experience.map((e) => (
          <li
            key={`${e.company}-${e.dates}`}
            className="group rounded-3xl border border-border bg-card p-6 transition-colors hover:border-fg focus-within:border-fg sm:p-8"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-5">
              <span
                aria-hidden
                className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl font-display text-lg font-extrabold tracking-[-0.03em] text-[#141413]"
                style={{ backgroundColor: e.color }}
              >
                {e.monogram}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                  <h3 className="font-display text-xl font-bold tracking-[-0.03em] sm:text-2xl">
                    {e.company}
                    <span className="font-medium text-muted"> — {e.role}</span>
                  </h3>
                  <p className="flex shrink-0 items-center gap-2 font-mono text-xs text-muted sm:text-right">
                    {e.current && (
                      <span className="relative flex size-2" role="img" aria-label="Current role">
                        <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald opacity-60 motion-reduce:animate-none" />
                        <span className="relative inline-flex size-2 rounded-full bg-emerald" />
                      </span>
                    )}
                    {e.dates}
                  </p>
                </div>
                <p className="mt-1 font-mono text-xs text-muted">{e.location}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">{e.summary}</p>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {e.tags.map((t) => (
                    <li
                      key={t}
                      className="rounded-full border border-border px-3 py-1 font-mono text-xs text-muted"
                    >
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
