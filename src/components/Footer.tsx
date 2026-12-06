import { CopyEmailButton } from "@/components/CopyEmailButton";
import { GithubIcon } from "@/components/GithubIcon";
import { LinkedinIcon } from "@/components/LinkedinIcon";
import { profile } from "@/data/portfolio";
import { HAS_RESUME } from "@/lib/resume";
import { secondaryButton } from "@/lib/styles";

export function Footer() {
  return (
    <footer id="contact" className="border-t border-line bg-plate">
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-20 sm:px-8 sm:pt-28">
        <h2 className="text-[clamp(2.5rem,6vw,4.75rem)] font-semibold leading-[0.95] tracking-[-0.02em]">
          Want to talk?
        </h2>
        <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-ink-2">
          I&apos;m looking for a Summer 2027 internship in backend or infrastructure. Email is the fastest way to reach
          me, and I&apos;m always happy to walk through any of these projects.
        </p>
        <div className="mt-8 flex flex-wrap items-start gap-2">
          <CopyEmailButton variant="full" tone="primary" />
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className={secondaryButton}>
            <LinkedinIcon />
            LinkedIn
            <span className="sr-only"> (opens in new tab)</span>
          </a>
          <a href={profile.github} target="_blank" rel="noopener noreferrer" className={secondaryButton}>
            <GithubIcon />
            GitHub
            <span className="sr-only"> (opens in new tab)</span>
          </a>
          {HAS_RESUME && (
            <a href={profile.resume} target="_blank" rel="noopener noreferrer" className={secondaryButton}>
              Resume
              <span className="sr-only"> (opens in new tab)</span>
            </a>
          )}
        </div>
        <p className="mt-20 border-t border-line pt-6 text-sm text-ink-2">© 2026 Michael Tiburcio</p>
      </div>
    </footer>
  );
}
