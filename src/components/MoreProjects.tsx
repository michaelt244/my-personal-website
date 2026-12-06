import { ArrowUpRight } from "lucide-react";
import { moreProjects } from "@/data/portfolio";
import { focusRing, labelText } from "@/lib/styles";

/** Smaller builds as plain rows under the stage: name, one line, stack, code link. */
export function MoreProjects() {
  return (
    <section aria-labelledby="more-projects-title" className="mx-auto mt-4 max-w-7xl px-5 sm:px-8">
      <h2 id="more-projects-title" className={`${labelText} border-t border-line pt-4 text-ink-2`}>
        More projects
      </h2>
      <ul className="mt-2">
        {moreProjects.map((p) => (
          <li
            key={p.title}
            className="grid gap-x-8 gap-y-1 border-b border-line py-4 last:border-0 md:grid-cols-[12rem_minmax(0,1fr)_auto] md:items-baseline"
          >
            <h3 className="text-lg font-semibold text-ink">{p.title}</h3>
            <div>
              <p className="max-w-[70ch] leading-relaxed text-ink-2">{p.line}</p>
              <p className="mt-1 text-[14px] text-ink-2">
                <span className="sr-only">Built with: </span>
                {p.stack.join(" · ")}
              </p>
            </div>
            <a
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1 self-start text-[14px] font-medium text-signal-ink hover:underline ${focusRing}`}
            >
              View code
              <ArrowUpRight className="size-3.5" aria-hidden />
              <span className="sr-only"> for {p.title} on GitHub (opens in new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
