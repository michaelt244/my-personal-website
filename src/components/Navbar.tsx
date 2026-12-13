import { profile } from "@/data/portfolio";
import { HAS_RESUME } from "@/lib/resume";
import { focusRing, primaryButton, secondaryButton } from "@/lib/styles";
import { GithubIcon } from "./GithubIcon";
import { LinkedinIcon } from "./LinkedinIcon";
import { ScrambleText } from "./ScrambleText";
import { ThemeToggle } from "./ThemeToggle";

/** Banner-style buttons: wide, equal width, each on its offset shadow. */
const wide = "px-3 sm:min-w-[8.5rem] sm:px-5";

/** The top banner: name on the left, where to find Michael on the right. */
export function Navbar() {
  return (
    <header className="relative z-[70] mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-x-8 gap-y-5 px-5 pb-2 pt-8 sm:px-8 sm:pt-10">
      <a
        href="#top"
        className={`font-mono text-[26px] font-bold leading-none tracking-[-0.02em] text-ink sm:text-[32px] ${focusRing}`}
      >
        <ScrambleText text={profile.name} />
      </a>
      <nav aria-label="Links" className="flex flex-wrap items-center gap-2.5 sm:gap-4">
        <a href={profile.linkedin} target="_blank" rel="noopener noreferrer" className={`${primaryButton} ${wide}`}>
          <LinkedinIcon />
          LinkedIn<span className="sr-only"> (opens in new tab)</span>
        </a>
        <a href={profile.github} target="_blank" rel="noopener noreferrer" className={`${secondaryButton} ${wide}`}>
          <GithubIcon />
          GitHub<span className="sr-only"> (opens in new tab)</span>
        </a>
        {HAS_RESUME && (
          <a href={profile.resume} target="_blank" rel="noopener noreferrer" className={`${secondaryButton} ${wide}`}>
            Resume<span className="sr-only"> (opens in new tab)</span>
          </a>
        )}
        <ThemeToggle />
      </nav>
    </header>
  );
}
