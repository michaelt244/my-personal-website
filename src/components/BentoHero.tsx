"use client";

import { ArrowUpRight, FileText } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { currently, profile } from "@/data/portfolio";
import { CopyEmailButton } from "./CopyEmailButton";

function SfClock() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const first = setTimeout(() => setNow(new Date()), 0);
    const id = setInterval(() => setNow(new Date()), 30_000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);
  const time = now
    ? new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Los_Angeles",
        hour: "numeric",
        minute: "2-digit",
      }).format(now)
    : " ";
  return (
    <p className="font-mono text-xs text-muted">
      <span className="text-fg">{time}</span> · San Francisco Bay Area
    </p>
  );
}

const card = "rounded-3xl border border-border bg-card p-6";
const iconBtn =
  "inline-flex size-10 items-center justify-center rounded-full border border-border bg-card text-fg transition-colors hover:border-emerald";

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

const ring =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

export function BentoHero() {
  const reduce = useReducedMotion();
  const item = (i: number) => ({
    initial: reduce ? false : { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay: i * 0.08, ease: "easeOut" as const },
  });

  return (
    <section id="about" className="mx-auto max-w-6xl scroll-mt-24 px-6 pb-16 pt-32">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <motion.div {...item(0)} className={`${card} flex flex-col justify-between gap-10 p-8 sm:p-10 lg:col-span-8`}>
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 font-mono text-xs text-muted">
              <span className="relative flex size-2" aria-hidden>
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald" />
              </span>
              {profile.status}
            </p>
            <h1 className="mt-5 font-display text-5xl font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-6xl lg:text-7xl">
              Hi, I&apos;m{" "}
              <em className="font-serif font-normal italic text-[#047857] dark:text-emerald">Michael</em>{" "}
              Tiburcio.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              {profile.bio}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className={`inline-flex items-center gap-2 rounded-full bg-cobalt px-5 py-2.5 text-sm font-medium text-white transition-transform hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${ring}`}
            >
              View Projects <ArrowUpRight className="size-4" aria-hidden />
            </a>
            <a
              href={profile.resume}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Resume (opens in new tab)"
              className={`inline-flex items-center gap-2 rounded-full border border-border bg-card px-5 py-2.5 text-sm font-medium transition-colors hover:border-fg ${ring}`}
            >
              <FileText className="size-4" aria-hidden /> Resume
            </a>
            <span className="flex items-center gap-2">
              <a
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub (opens in new tab)"
                className={`${iconBtn} ${ring}`}
              >
                <GithubIcon />
              </a>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn (opens in new tab)"
                className={`${iconBtn} ${ring}`}
              >
                <LinkedinIcon />
              </a>
              <CopyEmailButton variant="icon" />
            </span>
          </div>
        </motion.div>

        <div className="grid gap-4 lg:col-span-4">
          <motion.div
            {...item(1)}
            className="rounded-3xl border border-emerald/40 bg-emerald/10 p-6"
          >
            <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#047857] dark:text-emerald">
              <span className="size-2 rounded-full bg-emerald" aria-hidden /> Currently
            </p>
            <p className="mt-4 font-display text-2xl font-bold tracking-[-0.03em]">
              {currently.company}
            </p>
            <p className="text-sm font-medium text-fg">{currently.role}</p>
            <p className="mt-3 text-sm leading-relaxed text-muted">{currently.focus}</p>
          </motion.div>

          <motion.dl {...item(2)} className={`${card} grid grid-cols-3 gap-2 p-5 lg:grid-cols-1 lg:gap-4`}>
            {profile.stats.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-display text-2xl font-extrabold tracking-[-0.03em] sm:text-3xl">
                  {s.value}
                </dd>
                <p aria-hidden className="mt-1 text-xs text-muted">{s.label}</p>
              </div>
            ))}
          </motion.dl>

          <motion.div {...item(3)} className={card}>
            <ul className="flex flex-wrap gap-2">
              {profile.interests.map((t) => (
                <li
                  key={t}
                  className="rounded-full border border-border px-3 py-1 font-serif text-base italic"
                >
                  {t}
                </li>
              ))}
            </ul>
            <div className="mt-4 border-t border-border pt-4">
              <SfClock />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
