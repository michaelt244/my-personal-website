"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { githubProfile, profile, projects, type Link, type Project } from "@/data/portfolio";
import { wrapIndex } from "@/lib/carousel";
import { focusRing, iconButton, tagPill } from "@/lib/styles";
import { GithubIcon } from "./GithubIcon";
import { ProjectMedia, tints, type MediaBadge, type Tint } from "./ProjectMedia";
import { SectionHeading } from "./SectionHeading";

type Slide = {
  id: string;
  title: string;
  category: string;
  tagline: string;
  description: string;
  badge?: MediaBadge;
  stack: string[];
  links: Link[];
  tint: Tint;
  media?: Project["media"];
  terminal: { path: string; lines: string[] };
};

const githubHandle = profile.github.replace(/^https?:\/\/(www\.)?/, "");
const githubUser = githubHandle.split("/").pop() ?? "";
const publicRepos = projects
  .flatMap((p) => p.links)
  .map((l) => l.href.match(/github\.com\/([^/]+\/[^/?#]+)/)?.[1])
  .filter((r): r is string => Boolean(r));

const slides: Slide[] = [
  ...projects.map((p) => ({
    ...p,
    terminal: {
      path: `~/projects/${p.id}`,
      lines: [
        "$ cat README.md",
        `# ${p.title} — ${p.tagline}`,
        "$ cat stack.txt",
        p.stack.join(" · ").toLowerCase(),
      ],
    },
  })),
  {
    id: "github",
    title: githubProfile.label,
    category: "Open source",
    tagline: "Everything else lives here",
    description:
      "Experiments, hackathon builds, and the public repos behind the projects above.",
    stack: [],
    links: [{ label: githubHandle, href: githubProfile.href }],
    tint: "teal",
    terminal: { path: "~", lines: [`$ gh repo list ${githubUser}`, ...publicRepos] },
  },
];

const n = slides.length;
const pad = (v: number) => String(v).padStart(2, "0");

const card = "rounded-3xl border border-border bg-card";
// Hover lift + tinted border glow for project cards (no lift for reduced motion).
const lift =
  "transition-[translate,border-color,box-shadow] duration-300 ease-out hover:-translate-y-0.5 motion-reduce:hover:translate-y-0";

function ProjectLinks({ slide }: { slide: Slide }) {
  if (slide.links.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-3">
      {slide.links.map((l) => {
        const isGithub = l.href.includes("github.com");
        return (
          <a
            key={l.href}
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex max-w-full items-center gap-2 rounded-full bg-fg px-4 py-2 text-sm font-medium text-bg transition-transform hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${focusRing}`}
          >
            {isGithub && <GithubIcon />}
            <span className="truncate">{l.label}</span>
            <span className="sr-only">
              {slide.id === "github" ? "" : ` for ${slide.title}`} (opens in new tab)
            </span>
            <ArrowUpRight className="size-4 shrink-0" aria-hidden />
          </a>
        );
      })}
    </div>
  );
}

function SlideInfo({ slide, i }: { slide: Slide; i: number }) {
  return (
    <>
      <div className="flex items-center justify-between gap-3 font-mono text-xs text-muted">
        <span>
          <span className="text-fg">{pad(i + 1)}</span> / {pad(n)}
        </span>
        <span className="inline-flex items-center gap-2 uppercase tracking-widest">
          <span aria-hidden className={`size-1.5 rounded-full ${tints[slide.tint].dot}`} />
          {slide.category}
        </span>
      </div>
      <h3 className="mt-6 font-display text-3xl font-extrabold leading-tight tracking-[-0.03em] lg:text-4xl">
        {slide.title}
      </h3>
      <p className={`mt-1 font-serif text-xl italic leading-snug lg:text-2xl ${tints[slide.tint].text}`}>
        {slide.tagline}
      </p>
      <p className="mt-4 text-sm leading-relaxed text-muted lg:text-[15px]">{slide.description}</p>
      {slide.stack.length > 0 && (
        <ul aria-label="Tech stack" className="mt-5 flex flex-wrap gap-2">
          {slide.stack.map((t) => (
            <li key={t} className={tagPill}>
              {t}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function Carousel() {
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();
  const regionRef = useRef<HTMLDivElement>(null);
  const panelsRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const panelsId = useId();
  const slide = slides[index];

  // Mirror of `index` so rapid key repeats never compute from a stale render.
  const indexRef = useRef(0);
  const show = (i: number) => {
    indexRef.current = i;
    setIndex(i);
    return i;
  };
  const go = (delta: number) => show(wrapIndex(indexRef.current + delta, n));

  // Arrow keys are handled on the carousel's own keydown only — the page never
  // gets a global listener, so ←/→ scroll normally everywhere else.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const onChip = (e.target as HTMLElement).dataset.chip !== undefined;
    // Focus inside the outgoing slide would be lost when it turns inert; keep it in the carousel.
    if (panelsRef.current?.contains(document.activeElement)) regionRef.current?.focus();
    const next = go(e.key === "ArrowLeft" ? -1 : 1);
    if (onChip) chipRefs.current[next]?.focus();
  };

  const fade = reduce ? { duration: 0 } : { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const };

  return (
    <div
      ref={regionRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured projects"
      tabIndex={0}
      onKeyDown={onKeyDown}
      className="hidden rounded-[2rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-8 focus-visible:ring-offset-bg lg:block"
    >
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {`Project ${index + 1} of ${n}: ${slide.title}`}
      </p>

      <div className="grid grid-cols-12 gap-4">
        {/* Demo frame */}
        <div className={`${card} ${lift} ${tints[slide.tint].glow} col-span-7 flex flex-col p-3`}>
          <div className="relative aspect-video w-full">
            <AnimatePresence initial={false}>
              <motion.div
                key={slide.id}
                className="absolute inset-0"
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                // The incoming layer renders above the outgoing one; keep the
                // outgoing layer opaque until the fade-in ends so the frame
                // never dips to the card background mid-crossfade.
                exit={{ opacity: 0, transition: { delay: fade.duration, duration: 0 } }}
                transition={fade}
              >
                <ProjectMedia
                  title={slide.title}
                  tint={slide.tint}
                  media={slide.media}
                  badge={slide.badge}
                  terminal={slide.terminal}
                />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-auto flex items-center gap-3 px-1 pb-1 pt-4">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-controls={panelsId}
              aria-label="Previous project"
              className={`${iconButton} hover:border-fg ${focusRing}`}
            >
              <ArrowLeft className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-controls={panelsId}
              aria-label="Next project"
              className={`${iconButton} hover:border-fg ${focusRing}`}
            >
              <ArrowRight className="size-4" aria-hidden />
            </button>
            <div aria-hidden className="mx-2 h-1 flex-1 overflow-hidden rounded-full bg-border">
              <div
                className="h-full origin-left rounded-full bg-fg transition-transform duration-500 ease-out motion-reduce:transition-none"
                style={{ transform: `scaleX(${(index + 1) / n})` }}
              />
            </div>
          </div>
        </div>

        {/* Info card: every slide shares one grid cell, so the card's height is
            the tallest slide's and never jumps while flipping. */}
        <div
          id={panelsId}
          ref={panelsRef}
          className={`${card} ${lift} ${tints[slide.tint].glow} col-span-5 grid`}
        >
          {slides.map((s, i) => {
            const active = i === index;
            return (
              <div
                key={s.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${n}`}
                inert={!active}
                className={`flex flex-col p-8 [grid-area:1/1] transition-[opacity,transform] ease-out motion-reduce:transform-none motion-reduce:transition-none ${
                  active
                    ? "translate-y-0 opacity-100 delay-100 duration-500"
                    : "pointer-events-none translate-y-2 opacity-0 duration-300"
                }`}
              >
                <SlideInfo slide={s} i={i} />
                <div className="mt-auto pt-6">
                  <ProjectLinks slide={s} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Chip row */}
      <div className="mt-4 flex flex-wrap gap-2" aria-label="Choose a project" role="group">
        {slides.map((s, i) => {
          const active = i === index;
          return (
            <button
              key={s.id}
              ref={(el) => {
                chipRefs.current[i] = el;
              }}
              type="button"
              data-chip
              onClick={() => show(i)}
              aria-controls={panelsId}
              aria-current={active ? "true" : undefined}
              className={`relative inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${focusRing} ${
                active ? "border-fg text-bg" : "border-border bg-card text-muted hover:border-fg hover:text-fg"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="project-chip-highlight"
                  aria-hidden
                  className="absolute inset-0 rounded-full bg-fg"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                />
              )}
              <span className="relative inline-flex items-center gap-2">
                {s.id === "github" ? (
                  <GithubIcon className="size-3.5" />
                ) : (
                  <span aria-hidden className={`size-1.5 rounded-full ${tints[s.tint].dot}`} />
                )}
                {s.id === "github" ? "GitHub" : s.title}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function StackedList() {
  return (
    <ol className="grid grid-cols-1 gap-4 lg:hidden">
      {slides.map((s, i) => (
        <li key={s.id} className="min-w-0">
          <article className={`${card} ${lift} ${tints[s.tint].glow} min-w-0 p-3`}>
            <ProjectMedia
              title={s.title}
              tint={s.tint}
              media={s.media}
              badge={s.badge}
              terminal={s.terminal}
            />
            <div className="px-3 pb-4 pt-6 sm:px-5 sm:pb-6">
              <SlideInfo slide={s} i={i} />
              {s.links.length > 0 && (
                <div className="mt-6">
                  <ProjectLinks slide={s} />
                </div>
              )}
            </div>
          </article>
        </li>
      ))}
    </ol>
  );
}

export function Projects() {
  return (
    <section id="projects" className="mx-auto max-w-6xl scroll-mt-24 px-6 py-16">
      <SectionHeading eyebrow="Projects" title="Things I've" accent="built" />
      <Carousel />
      <StackedList />
    </section>
  );
}
