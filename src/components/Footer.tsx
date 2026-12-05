import { CopyEmailButton } from "@/components/CopyEmailButton";
import { GithubIcon } from "@/components/GithubIcon";
import { LinkedinIcon } from "@/components/LinkedinIcon";
import { profile } from "@/data/portfolio";

const ring =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 focus-visible:ring-offset-bg";
const linkBtn = `inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-medium text-fg transition-colors hover:border-emerald ${ring}`;

export function Footer() {
  return (
    <footer id="contact" className="mx-auto max-w-5xl scroll-mt-24 px-6 pb-10 pt-12">
      <div className="rounded-3xl border border-emerald/40 bg-emerald/10 p-8 sm:p-12">
        <h2 className="font-display text-3xl font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-4xl">
          Let&apos;s talk systems, vision, or cool tech.
        </h2>
        <p className="mt-3 text-muted">Always down to chat—reach out anytime.</p>
        <div className="mt-6 flex flex-wrap items-start gap-3">
          <CopyEmailButton variant="full" />
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className={linkBtn}>
            <LinkedinIcon />
            LinkedIn
            <span className="sr-only"> (opens in new tab)</span>
          </a>
          <a href={profile.github} target="_blank" rel="noopener noreferrer" className={linkBtn}>
            <GithubIcon />
            GitHub
            <span className="sr-only"> (opens in new tab)</span>
          </a>
        </div>
      </div>
      <p className="mt-8 text-center font-mono text-xs text-muted">© 2026 Michael Tiburcio</p>
    </footer>
  );
}
