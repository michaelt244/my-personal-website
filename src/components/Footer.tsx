import { ContactTerminal } from "@/components/ContactTerminal";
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
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16">
          <div>
            <h2 className="text-4xl font-semibold leading-none tracking-[-0.01em] sm:text-5xl">Say hi</h2>
            <p className="mt-4 max-w-[36ch] text-lg leading-relaxed text-ink-2">
              Looking for a Summer 2027 internship in backend or infrastructure. Leave a note and it opens in your email.
            </p>
          </div>
          <ContactTerminal />
        </div>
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
