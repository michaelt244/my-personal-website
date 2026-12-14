"use client";

import Image from "next/image";
import { ArrowRight, ArrowUpRight, Maximize2, Minimize2 } from "lucide-react";
import { useEffect, useEffectEvent, useRef, useState, type KeyboardEvent } from "react";
import { githubProfile, profile, projects } from "@/data/portfolio";
import { wrapIndex } from "@/lib/carousel";
import {
  focusRing,
  labelText,
  primaryButton,
  secondaryButton,
} from "@/lib/styles";
import { DemoMedia } from "./DemoMedia";
import { GithubIcon } from "./GithubIcon";
import { LiveDot } from "./LiveDot";
import { scenes } from "./yard/scenes";
import { worlds } from "./yard/worlds";
import { World } from "./yard/World";
import { Offline } from "./Offline";
import { copyText } from "@/lib/copy";
import { Shell } from "./Shell";
import { closedLink, Prompt, Terminal } from "./Terminal";
import { Yard } from "./yard/Yard";

const termLink = `font-mono text-[14px] text-[#5CC8B8] underline decoration-[#5CC8B8]/40 underline-offset-4 hover:decoration-[#5CC8B8] ${focusRing}`;

/** Copies the email address, for visitors whose mail link would open an app they don't use. */
function CopyEmail() {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    setState((await copyText(profile.email)) ? "copied" : "failed");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 1800);
  }

  return (
    <button type="button" onClick={copy} className={`-my-1.5 py-1.5 text-[#9AA7B8] hover:text-[#E6EBF2] ${focusRing}`}>
      <span aria-live="polite">[{state === "copied" ? "copied" : state === "failed" ? "copy failed" : "copy"}]</span>
      <span className="sr-only"> email address</span>
    </button>
  );
}

export function Intro() {
  return (
    <section
      id="top"
      aria-labelledby="intro-name"
      className="mx-auto max-w-7xl px-5 pt-10 sm:px-8 sm:pt-14"
    >
      <h1 id="intro-name" className="sr-only">
        {profile.name}, about me
      </h1>
      <Terminal
        title="michaelt244: ~"
        name="about"
        closedNote={
          <>
            whoami: <span className="text-ink">{profile.name}</span> · {profile.status} ·{" "}
            <a href={`mailto:${profile.email}`} className={closedLink}>
              {profile.email}
            </a>
          </>
        }
      >
        <Shell
          bio={
            <>
              <p className="mt-3 flex items-center gap-2.5 font-mono text-[13px] text-[#9AA7B8]">
                <LiveDot />
                {profile.status}
              </p>
              <div className="mt-4 max-w-[64ch] space-y-3 font-sans text-[17px] leading-relaxed text-[#E6EBF2]">
                {profile.about.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
            </>
          }
          mail={
            // The header already links LinkedIn, GitHub and the resume: the terminal only adds the email.
            <div className="mt-6 font-mono text-[14px]">
              <Prompt>
                <span className="text-[#E6EBF2]">mail </span>
                <a href={`mailto:${profile.email}`} className={termLink}>
                  {profile.email}
                </a>{" "}
                <CopyEmail />
              </Prompt>
            </div>
          }
          photo={
            <Image
              src="/me-headshot.jpg"
              alt="Headshot of Michael"
              width={640}
              height={800}
              priority
              sizes="(min-width: 1024px) 300px, 260px"
              className="mx-auto w-full max-w-[260px] -rotate-[1.5deg] rounded-[4px] border-4 border-[#E6EBF2] shadow-[0_10px_24px_-12px_rgba(0,0,0,0.7)] lg:max-w-[300px]"
            />
          }
        />
      </Terminal>
      <div className="mt-6">
        <Offline />
      </div>
    </section>
  );
}

type StageMode = { kind: "overview" } | { kind: "steps"; step: number };
type View = "diagram" | "demo" | "world";
const VIEW_LABEL: Record<View, string> = {
  diagram: "How it works",
  demo: "Demo",
  world: "Story",
};

function Trophy() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-[18px]"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinejoin="round"
      aria-hidden
    >
      <path
        d="M4.5 2h7v4a3.5 3.5 0 0 1-7 0V2Z"
        fill="currentColor"
        fillOpacity={0.18}
      />
      <path
        d="M4.5 3.5H2.5v1a2.5 2.5 0 0 0 2.3 2.5M11.5 3.5h2v1a2.5 2.5 0 0 1-2.3 2.5M8 9.5V12M5.5 14h5M6.5 12h3"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Stage() {
  const [index, setIndex] = useState(0);
  // Projects with an "In the world" scene open on it; the system diagram is one tap away.
  const [view, setView] = useState<View>(() =>
    worlds[projects[0].id] ? "world" : "diagram",
  );
  const [mode, setMode] = useState<StageMode>({ kind: "overview" });
  const [hasSwitched, setHasSwitched] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const walkTriggerRef = useRef<HTMLButtonElement | null>(null);

  const project = projects[index];
  const scene = scenes[project.id];
  const world = worlds[project.id];
  const views: View[] = [
    ...(world ? (["world"] as const) : []),
    "diagram",
    ...(project.media ? (["demo"] as const) : []),
  ];
  const inSteps = view === "diagram" && mode.kind === "steps";
  const currentStep = inSteps ? scene.steps[mode.step] : null;

  const select = (i: number, focus = false) => {
    const next = wrapIndex(i, projects.length);
    if (next !== index) setHasSwitched(true);
    setIndex(next);
    setView(worlds[projects[next].id] ? "world" : "diagram");
    setMode({ kind: "overview" });
    if (focus) tabs.current[next]?.focus();
  };

  // The about window's shell can open a project by name.
  const openFromShell = useEffectEvent((id: string) => {
    const i = projects.findIndex((p) => p.id === id);
    if (i >= 0) select(i);
  });
  useEffect(() => {
    const onPick = (e: Event) => openFromShell((e as CustomEvent<string>).detail);
    window.addEventListener("portfolio:project", onPick);
    return () => window.removeEventListener("portfolio:project", onPick);
  }, []);

  const figureRef = useRef<HTMLElement | null>(null);
  const blockClick = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  /** From any view: open the diagram at step 1 and bring it on screen. */
  const startTour = () => {
    setView("diagram");
    setMode({ kind: "steps", step: 0 });
    requestAnimationFrame(() => {
      const fig = figureRef.current;
      if (!fig) return;
      if (
        fig.getBoundingClientRect().top < 0 ||
        fig.getBoundingClientRect().top > window.innerHeight * 0.5
      ) {
        fig.scrollIntoView({
          block: "start",
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
        });
      }
      fig
        .querySelector<HTMLElement>('[aria-current="step"]')
        ?.focus({ preventScroll: true });
    });
  };
  const [full, setFull] = useState(false);
  useEffect(() => {
    const sync = () =>
      setFull(
        document.fullscreenElement === figureRef.current && !!figureRef.current,
      );
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);
  /** The whole diagram, and its walkthrough, full screen. */
  const toggleFull = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void figureRef.current?.requestFullscreen?.();
  };
  const tourLabel = `Walk me through it · ${scene.steps.length} steps`;
  const exitSteps = () => {
    setMode({ kind: "overview" });
    requestAnimationFrame(() => walkTriggerRef.current?.focus());
  };
  const setStep = (s: number) => {
    const clamped = Math.max(0, Math.min(scene.steps.length - 1, s));
    setMode({ kind: "steps", step: clamped });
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

  const onStepKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!inSteps) return;
    if (e.key === "Escape") {
      e.preventDefault();
      exitSteps();
      return;
    }
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setStep(mode.step + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setStep(mode.step - 1);
    }
  };

  const progressPct = ((index + 1) / projects.length) * 100;

  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="mx-auto max-w-7xl scroll-mt-16 px-5 sm:px-8"
    >
      <div className="border-t border-line pt-20 sm:pt-24">
        <h2
          id="projects-title"
          className="mb-8 text-4xl font-semibold leading-none tracking-[-0.01em] sm:mb-10 sm:text-5xl"
        >
          Cool projects I&apos;ve built
        </h2>
      </div>

      <div className="flex flex-col">
        <div
          role="tablist"
          aria-label="Projects"
          className="grid grid-cols-3 border-t border-line lg:grid-cols-6"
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
                className={`-mt-px flex flex-col items-start gap-0.5 border-t-[3px] px-2.5 py-3 text-left transition-colors sm:px-3 lg:px-4 ${
                  active
                    ? "border-signal-ink text-ink"
                    : "border-transparent text-ink-2 hover:bg-plate hover:text-ink"
                } ${focusRing} focus-visible:ring-inset focus-visible:ring-offset-0`}
              >
                <span className="text-[14px] font-semibold sm:text-[15px]">
                  {p.title}
                </span>
                <span className="text-[12px] text-ink-2 sm:text-[13px]">
                  {p.category}
                </span>
              </button>
            );
          })}
        </div>

        <div className="border-t border-line">
          <div className="h-[2px] w-full bg-line" aria-hidden>
            <div
              className="h-full bg-signal-ink transition-[width] duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex items-center justify-between py-2 text-[13px] text-ink-2">
            <span className="font-label font-semibold tracking-[0.12em] text-ink">
              {index + 1} / {projects.length}
            </span>
            <a
              href={githubProfile.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1 font-medium text-ink-2 transition-colors hover:text-ink ${focusRing}`}
            >
              All repos on GitHub
              <ArrowUpRight className="size-3.5" aria-hidden />
              <span className="sr-only"> (opens in new tab)</span>
            </a>
          </div>
        </div>

        <div
          id="project-panel"
          role="tabpanel"
          aria-labelledby={`tab-${project.id}`}
          onKeyDown={onStepKey}
          className="grid border-t border-line lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]"
        >
          <figure
            ref={figureRef}
            className="relative scroll-mt-20 pb-6 pt-4 sm:pt-5 lg:pr-8 lg:pt-4 [&:fullscreen]:overflow-y-auto [&:fullscreen]:bg-ground [&:fullscreen]:px-[6vw] [&:fullscreen]:py-10"
          >
            <div className="absolute right-0 top-3 z-10 flex items-center gap-2 lg:right-8 [figure:fullscreen_&]:right-[6vw] [figure:fullscreen_&]:top-6">
              {view === "diagram" && (
                <button
                  type="button"
                  onClick={toggleFull}
                  aria-label={
                    full ? "Exit full screen" : "Show the diagram full screen"
                  }
                  className={`inline-flex size-8 items-center justify-center rounded-[3px] border border-line text-ink-2 hover:text-ink ${focusRing}`}
                >
                  {full ? (
                    <Minimize2 className="size-4" aria-hidden />
                  ) : (
                    <Maximize2 className="size-4" aria-hidden />
                  )}
                </button>
              )}
              {views.length > 1 && (
                <div className="flex" role="group" aria-label="View">
                  {views.map((v) => (
                    <button
                      key={v}
                      type="button"
                      aria-pressed={view === v}
                      onClick={() => setView(v)}
                      className={`h-8 border border-line px-3 text-[13px] first:rounded-l-[3px] last:-ml-px last:rounded-r-[3px] ${
                        view === v
                          ? "bg-ink text-ground"
                          : "text-ink-2 hover:text-ink"
                      } ${focusRing}`}
                    >
                      {VIEW_LABEL[v]}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {view === "demo" && project.media ? (
              <div className="pt-10">
                <DemoMedia media={project.media} />
              </div>
            ) : view === "world" && world ? (
              <div className="relative pt-12">
                <div
                  className="mx-auto px-8 sm:px-12"
                  style={{ width: "min(100%, calc(58svh * 1.45))" }}
                >
                  <World key={project.id} world={world} title={project.title} />
                </div>
              </div>
            ) : (
              <div className="relative">
                {/* The yard uses the full column. */}
                <div
                  className="mx-auto"
                  style={{
                    width: full
                      ? "min(100%, calc(78svh * 1.6))"
                      : "min(100%, calc(64svh * 1.6))",
                  }}
                  onDoubleClick={() => {
                    clearTimeout(blockClick.current);
                    toggleFull();
                  }}
                  title={
                    full
                      ? "Double-click to exit full screen"
                      : "Double-click to see it full screen"
                  }
                >
                  <Yard
                    key={project.id}
                    scene={scene}
                    title={project.title}
                    activeStep={inSteps ? mode.step : null}
                    animateRise={hasSwitched}
                    onBlockClick={(id) => {
                      // Wait out a possible double-click (full screen) before jumping.
                      clearTimeout(blockClick.current);
                      blockClick.current = setTimeout(() => {
                        // The step where this block first matters; stay put if the current step already shows it.
                        if (
                          inSteps &&
                          scene.steps[mode.step].focus.includes(id)
                        )
                          return;
                        const i = scene.steps.findIndex((st) =>
                          st.focus.includes(id),
                        );
                        if (i >= 0) setMode({ kind: "steps", step: i });
                      }, 240);
                    }}
                  />
                </div>
              </div>
            )}

            {view === "diagram" && !inSteps && (
              <figcaption className="mt-3">
                <button
                  ref={walkTriggerRef}
                  type="button"
                  onClick={startTour}
                  className={`${primaryButton} mb-3`}
                >
                  {tourLabel}
                  <ArrowRight className="size-4" aria-hidden />
                </button>
                <p className="max-w-[62ch] text-[15px] leading-relaxed text-ink-2">
                  {scene.summary}{" "}
                  <span className="hidden text-ink pointer-fine:inline">
                    Click a block to see its step. Double click for full screen.
                  </span>
                  <span className="text-ink pointer-fine:hidden">
                    Tap any block to jump to its step.
                  </span>
                </p>
                {project.thinking && (
                  <details
                    open
                    className="group mt-4 border-t border-line pt-3"
                  >
                    <summary
                      className={`flex cursor-pointer list-none items-center gap-2 text-[15px] font-medium text-ink ${focusRing}`}
                    >
                      <ArrowRight
                        className="size-4 transition-transform group-open:rotate-90"
                        aria-hidden
                      />
                      Design choices
                    </summary>
                    <ul className="mt-2.5 space-y-2.5 pl-6">
                      {project.thinking.map((n) => (
                        <li
                          key={n.lead}
                          className="max-w-[62ch] text-[15px] leading-relaxed text-ink-2"
                        >
                          <span className="font-semibold text-ink">
                            {n.lead}
                          </span>{" "}
                          {n.text}
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </figcaption>
            )}

            {inSteps && currentStep && (
              <div className="mt-5 space-y-4">
                <div
                  role="group"
                  aria-label="Walkthrough steps"
                  className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4"
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    {scene.steps.map((s, i) => {
                      const active = i === mode.step;
                      return (
                        <button
                          key={s.title}
                          type="button"
                          aria-label={`Step ${i + 1}: ${s.title}`}
                          aria-current={active ? "step" : undefined}
                          onClick={() => setStep(i)}
                          className={`inline-flex h-8 min-w-8 items-center justify-center rounded-[3px] border px-2 font-label text-[13px] font-semibold transition-colors ${
                            active
                              ? "border-edge bg-signal text-[#0b1a2e]"
                              : "border-ink/25 text-ink-2 hover:border-ink hover:text-ink"
                          } ${focusRing}`}
                        >
                          {i + 1}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      disabled={mode.step === 0}
                      onClick={() => setStep(mode.step - 1)}
                      className={`ml-1 inline-flex h-8 items-center rounded-[3px] border border-ink/25 px-2.5 text-[13px] font-medium text-ink transition-colors hover:border-ink disabled:opacity-40 ${focusRing}`}
                    >
                      Prev
                    </button>
                    <button
                      type="button"
                      disabled={mode.step === scene.steps.length - 1}
                      onClick={() => setStep(mode.step + 1)}
                      className={`inline-flex h-8 items-center rounded-[3px] border border-ink/25 px-2.5 text-[13px] font-medium text-ink transition-colors hover:border-ink disabled:opacity-40 ${focusRing}`}
                    >
                      Next
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={exitSteps}
                    className={`inline-flex h-8 items-center rounded-[3px] px-2.5 text-[13px] font-medium text-ink-2 transition-colors hover:text-ink ${focusRing}`}
                  >
                    Back to overview
                  </button>
                </div>

                <div aria-live="polite" className="max-w-[65ch]">
                  <p className="text-[16px] font-semibold text-ink">
                    {mode.step + 1}. {currentStep.title}
                  </p>
                  <p className="mt-1 text-[15px] leading-relaxed text-ink-2">
                    {currentStep.body}
                  </p>
                </div>

                {currentStep.code && (
                  <details
                    key={mode.step}
                    className="group border border-line bg-plate"
                  >
                    <summary
                      className={`flex cursor-pointer list-none items-center gap-2 px-3 py-2 text-[14px] font-medium text-ink [&::-webkit-details-marker]:hidden ${focusRing}`}
                    >
                      <ArrowRight
                        className="size-4 transition-transform group-open:rotate-90"
                        aria-hidden
                      />
                      Show the code
                    </summary>
                    <div className="flex flex-wrap items-center justify-between gap-2 border-y border-line px-3 py-2">
                      <h4 className="font-mono text-[12px] font-medium text-ink">
                        {currentStep.code.path} · lines{" "}
                        {currentStep.code.lines[0]}–{currentStep.code.lines[1]}
                      </h4>
                      <a
                        href={`https://github.com/michaelt244/${currentStep.code.repo}/blob/${currentStep.code.sha}/${currentStep.code.path}#L${currentStep.code.lines[0]}-L${currentStep.code.lines[1]}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1 text-[12px] font-medium text-signal-ink hover:underline ${focusRing}`}
                      >
                        View on GitHub
                        <ArrowUpRight className="size-3.5" aria-hidden />
                        <span className="sr-only"> (opens in new tab)</span>
                      </a>
                    </div>
                    <pre className="overflow-x-auto bg-ground p-3 font-mono text-[12px] leading-relaxed text-ink">
                      <code>{currentStep.code.text}</code>
                    </pre>
                  </details>
                )}
              </div>
            )}
          </figure>

          <div className="border-t border-line py-8 lg:border-l lg:border-t-0 lg:py-10 lg:pl-8">
            <h3 className="flex flex-wrap items-center gap-x-4 gap-y-2 text-4xl font-semibold leading-none tracking-[-0.01em] sm:text-[2.75rem]">
              {project.title}
              {project.award && (
                <span
                  className="inline-flex items-center gap-1.5 text-[15px] font-semibold tracking-normal text-signal-ink"
                  title={`${project.award.place} place, ${project.award.event}`}
                >
                  <Trophy />
                  <span aria-hidden>{project.award.place}</span>
                  <span className="sr-only">
                    {project.award.place} place, {project.award.event}
                  </span>
                </span>
              )}
            </h3>
            <p className="mt-3 text-lg text-ink">{project.tagline}</p>
            <p className="mt-5 max-w-[60ch] text-[17px] leading-relaxed text-ink">
              {project.description}
            </p>

            {project.story && (
              <div className="mt-5 space-y-4">
                {(
                  [
                    ["Why we built it", project.story.why],
                    ["How we built it", project.story.built],
                    ["What I learned", project.story.learned],
                  ] as const
                ).map(([heading, text]) =>
                  text ? (
                    <section key={heading}>
                      <h4 className={`${labelText} text-ink-2`}>{heading}</h4>
                      <p className="mt-1.5 max-w-[60ch] text-[15px] leading-relaxed text-ink-2">
                        {text}
                      </p>
                    </section>
                  ) : null,
                )}
              </div>
            )}

            <dl className="mt-6 border-t border-line pt-4">
              <dt className={`${labelText} text-ink-2`}>Built with</dt>
              <dd className="mt-1.5 text-[15px] text-ink">
                {project.stack.join(" · ")}
              </dd>
            </dl>

            {/* Under the diagram the walkthrough has its own button; elsewhere this is the way in. */}
            {view !== "diagram" && (
              <button
                ref={walkTriggerRef}
                type="button"
                onClick={startTour}
                className={`${primaryButton} mt-6`}
              >
                {tourLabel}
                <ArrowRight className="size-4" aria-hidden />
              </button>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-2">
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
                    {l.label === "GitHub" ? "View code" : l.label}
                    <span className="sr-only">
                      {" "}
                      for {project.title} on {l.label} (opens in new tab)
                    </span>
                  </a>
                ))
              ) : (
                <p className="text-[15px] text-ink-2">
                  Code isn&apos;t public.
                </p>
              )}
              <button
                type="button"
                onClick={() => select(index + 1)}
                className={`${secondaryButton} border-transparent text-ink-2 shadow-none hover:border-transparent hover:bg-transparent hover:text-ink active:translate-x-0 active:translate-y-0`}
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
