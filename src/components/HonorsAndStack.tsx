import { clubs, honors, skills } from "@/data/portfolio";
import { SectionHeading } from "@/components/SectionHeading";

const medalDot = {
  gold: "bg-amber",
  bronze: "bg-[#B45309]",
} as const;

export function HonorsAndStack() {
  return (
    <section id="stack" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-24">
      <div className="grid gap-12 md:grid-cols-2">
        <div>
          <SectionHeading eyebrow="Recognition" title="Honors &" accent="communities" />
          <ul className="space-y-3">
            {honors.map((h) => (
              <li
                key={`${h.title}-${h.detail ?? ""}`}
                className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4"
              >
                <span
                  aria-hidden
                  className={`mt-1.5 size-2.5 shrink-0 rounded-full ${
                    h.medal ? medalDot[h.medal] : "bg-border"
                  }`}
                />
                <div>
                  <p className="font-display font-bold">{h.title}</p>
                  {h.detail && <p className="mt-0.5 text-sm text-muted">{h.detail}</p>}
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-5 font-mono text-xs text-muted">
            <span className="uppercase tracking-widest">Clubs</span>
            <span aria-hidden> · </span>
            {clubs.join(" · ")}
          </p>
        </div>

        <div>
          <SectionHeading eyebrow="Toolbox" title="The" accent="stack" />
          <div className="space-y-6">
            {skills.map((g) => (
              <div key={g.group}>
                <h3 className="font-mono text-xs uppercase tracking-widest text-muted">{g.group}</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {g.items.map((item) => (
                    <li
                      key={item}
                      className="rounded-full border border-border bg-card px-3 py-1 font-mono text-xs text-fg"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
