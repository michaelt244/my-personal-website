"use client";

import { ArrowRight, ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, type KeyboardEvent } from "react";
import { githubProfile, profile, projects } from "@/data/portfolio";
import { wrapIndex } from "@/lib/carousel";
import { focusRing, iconButton, labelText, primaryButton, secondaryButton } from "@/lib/styles";
import { CopyEmailButton } from "./CopyEmailButton";
import { DemoMedia } from "./DemoMedia";
import { GithubIcon } from "./GithubIcon";
import { LinkedinIcon } from "./LinkedinIcon";
import { LiveDot } from "./LiveDot";
import { scenes } from "./yard/scenes";
import { Yard } from "./yard/Yard";

/** Award labels arrive with a medal emoji; the page draws its own marks instead. */
const stripEmoji = (s: string) => s.replace(/^\p{Extended_Pictographic}️?\s*/u, "");

const [bioLead, bioRest] = (() => {
  const cut = profile.bio.indexOf(" Previously");
  return cut === -1 ? [profile.bio, ""] : [profile.bio.slice(0, cut), profile.bio.slice(cut + 1)];
})();

export function Intro() {
  return (
    <section id="top" aria-labelledby="intro-name" className="mx-auto max-w-7xl px-5 pt-7 sm:px-8 sm:pt-12">
      <div className="grid gap-x-12 gap-y-4 sm:gap-y-6 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-end">
        <h1
          id="intro-name"
          className="text-[clamp(2.75rem,7vw,5.5rem)] font-semibold leading-[0.92] tracking-[-0.02em]"
        >
          {profile.name}
        </h1>
        <div className="lg:max-w-[58ch] lg:justify-self-end">
          <p className="text-base leading-relaxed text-ink-2 sm:text-[17px]">
            {bioLead}
            {/* On phones the "Previously at…" sentence waits for the experience road below. */}
            {bioRest && <span className="hidden sm:inline"> {bioRest}</span>}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 sm:mt-5">
            <div className="flex flex-wrap items-center gap-2">
              <a href={profile.resume} target="_blank" rel="noopener noreferrer" className={primaryButton}>
                Resume<span className="sr-only"> (opens in new tab)</span>
              </a>
              <a
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub (opens in new tab)"
                className={iconButton}
              >
                <GithubIcon />
              </a>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn (opens in new tab)"
                className={iconButton}
              >
                <LinkedinIcon />
              </a>
              <CopyEmailButton variant="icon" />
            </div>
            <p className="flex items-center gap-2.5 text-[15px] text-ink">
              <LiveDot />
              {profile.status}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Stage() {
  const [index, setIndex] = useState(0);
  const [view, setView] = useState<"diagram" | "demo">("diagram");
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const project = projects[index];
  const scene = scenes[project.id];
  const award = project.badge.kind === "award" ? stripEmoji(project.badge.label) : null;

  const select = (i: number, focus = false) => {
    const next = wrapIndex(i, projects.length);
    setIndex(next);
    setView("diagram");
    if (focus) tabs.current[next]?.focus();
  };

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const moves: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowDown: index + 1,
      ArrowLeft: index - 1,
      ArrowUp: index - 1,
      Home: 0,
      End: projects.length - 1,
    };
    if (!(e.key in moves)) return;
    e.preventDefault();
    select(moves[e.key], true);
  };

  return (
    <section id="projects" aria-labelledby="projects-title" className="mx-auto mt-6 max-w-7xl px-5 sm:mt-8 sm:px-8 lg:mt-10">
      <h2 id="projects-title" className="sr-only">
        Projects
      </h2>

      <div className="flex flex-col">
        <div
          role="tablist"
          aria-label="Projects"
          className="order-first -mx-5 flex snap-x overflow-x-auto border-t border-line px-5 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-6"
        >
          {projects.map((p, i) => {
            const active = i === index;
            return (
              <button
                key={p.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                id={`tab-${p.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="project-panel"
                tabIndex={active ? 0 : -1}
                onClick={() => select(i)}
                onKeyDown={onTabKey}
                className={`-mt-px flex shrink-0 snap-start flex-col items-start gap-0.5 border-t-[3px] px-3 py-3 text-left transition-colors lg:px-4 ${
                  active ? "border-signal-ink text-ink" : "border-transparent text-ink-2 hover:bg-plate hover:text-ink"
                } ${focusRing} focus-visible:ring-inset focus-visible:ring-offset-0`}
              >
                <span className="text-[15px] font-semibold">{p.title}</span>
                <span className="text-[13px] text-ink-2">{p.category}</span>
              </button>
            );
          })}
          <a
            href={githubProfile.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`relative -mt-px flex shrink-0 items-center gap-1.5 border-t-[3px] border-transparent px-3 py-3 text-[15px] font-medium text-ink-2 hover:text-ink lg:justify-end lg:px-4 ${focusRing} focus-visible:ring-inset focus-visible:ring-offset-0`}
          >
            All repos on GitHub
            <ArrowUpRight className="size-4" aria-hidden />
            <span className="sr-only"> (opens in new tab)</span>
          </a>
        </div>

        <div
          id="project-panel"
          role="tabpanel"
          aria-labelledby={`tab-${project.id}`}
          className="grid border-t border-line lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]"
        >
          <figure className="relative pb-6 pt-5 sm:pt-8 lg:pr-8 lg:pt-6">
            {project.media && (
              <div className="absolute right-0 top-3 z-10 flex lg:right-8" role="group" aria-label="View">
                {(["diagram", "demo"] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={view === v}
                    onClick={() => setView(v)}
                    className={`h-8 border border-line px-3 text-[13px] capitalize first:rounded-l-[3px] last:-ml-px last:rounded-r-[3px] ${
                      view === v ? "bg-ink text-ground" : "text-ink-2 hover:text-ink"
                    } ${focusRing}`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            )}

            {view === "demo" && project.media ? (
              <div className="pt-10">
                <DemoMedia media={project.media} />
              </div>
            ) : (
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={project.id}
                  initial="hidden"
                  animate="shown"
                  exit={{ opacity: 0, transition: { duration: 0.16 } }}
                  className="mx-auto"
                  style={{ width: "min(100%, calc(58svh * 1.45))" }}
                >
                  <Yard scene={scene} title={project.title} />
                </motion.div>
              </AnimatePresence>
            )}

            <figcaption className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
              <p className="max-w-[58ch] text-[15px] leading-relaxed text-ink-2">
                {scene.summary}{" "}
                <span className="text-ink-2/80">Animated illustration; the figures are real results.</span>
              </p>
              <dl className="flex shrink-0 gap-7">
                {scene.readouts.map((r) => (
                  <div key={r.label} className="flex flex-col">
                    <dt className="order-last text-[13px] text-ink-2">{r.label}</dt>
                    <dd className="font-label text-2xl font-semibold leading-tight text-ink">{r.value}</dd>
                  </div>
                ))}
              </dl>
            </figcaption>
          </figure>

          <div className="border-t border-line py-8 lg:border-l lg:border-t-0 lg:py-10 lg:pl-8">
            <h3 className="text-4xl font-semibold leading-none tracking-[-0.01em] sm:text-[2.75rem]">
              {project.title}
            </h3>
            <p className="mt-3 text-lg text-ink">{project.tagline}</p>
            {award && (
              <p className="mt-4 flex items-center gap-2 text-[15px] font-medium text-signal-ink">
                <svg viewBox="0 0 12 12" className="size-3" aria-hidden>
                  <path d="M6 0.5 11.5 6 6 11.5 0.5 6Z" fill="currentColor" />
                </svg>
                {award}
              </p>
            )}
            <p className="mt-5 max-w-[60ch] leading-relaxed text-ink-2">{project.description}</p>

            <dl className="mt-6 border-t border-line pt-4">
              <dt className={`${labelText} text-ink-2`}>Built with</dt>
              <dd className="mt-1.5 text-[15px] text-ink">{project.stack.join(" · ")}</dd>
            </dl>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              {project.links.length > 0 ? (
                project.links.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={secondaryButton}
                  >
                    {l.label === "GitHub" && <GithubIcon />}
                    View code
                    <span className="sr-only"> for {project.title} on {l.label} (opens in new tab)</span>
                  </a>
                ))
              ) : (
                <p className="text-[15px] text-ink-2">Code isn&apos;t public.</p>
              )}
              <button
                type="button"
                onClick={() => select(index + 1)}
                className={`${secondaryButton} border-transparent text-ink-2 hover:border-transparent hover:text-ink`}
              >
                Next: {projects[wrapIndex(index + 1, projects.length)].title}
                <ArrowRight className="size-4" aria-hidden />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
