import { clubs, honors, skills } from "@/data/portfolio";
import { labelText } from "@/lib/styles";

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
          <dl className="mt-8">
            {skills.map((g) => (
              <div
                key={g.group}
                className="grid gap-1.5 border-t border-line py-4 last:border-b sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-6"
              >
                <dt className={`${labelText} pt-1 text-ink-2`}>{g.group}</dt>
                <dd className="text-[17px] leading-relaxed text-ink">{g.items.join(" · ")}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
