"use client";

import { ArrowUpRight, FileText } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { currently, profile } from "@/data/portfolio";
import { CopyEmailButton } from "./CopyEmailButton";
import { GithubIcon } from "./GithubIcon";
import { LinkedinIcon } from "./LinkedinIcon";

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

const ring =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 focus-visible:ring-offset-bg";

// Same initial style on server and client (no hydration mismatch); the app's
// <MotionConfig reducedMotion="user"> drops the y-shift for reduced motion.
const item = (i: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay: i * 0.08, ease: "easeOut" as const },
});

export function BentoHero() {
  return (
    <section id="about" className="mx-auto max-w-6xl scroll-mt-24 px-6 pb-16 pt-32">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <motion.div {...item(0)} className={`${card} flex flex-col justify-between gap-10 p-6 sm:p-10 lg:col-span-8`}>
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
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <a
              href="#projects"
              className={`inline-flex items-center gap-2 rounded-full bg-cobalt whitespace-nowrap px-3.5 py-2.5 text-sm font-medium text-white sm:px-5 transition-transform hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${ring}`}
            >
              View Projects <ArrowUpRight className="size-4" aria-hidden />
            </a>
            <a
              href={profile.resume}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Resume (opens in new tab)"
              className={`inline-flex items-center gap-2 rounded-full border border-border bg-card whitespace-nowrap px-3.5 py-2.5 text-sm font-medium transition-colors hover:border-fg sm:px-5 ${ring}`}
            >
              <FileText className="size-4" aria-hidden /> Resume
            </a>
            </div>
            <span className="flex flex-wrap items-center gap-x-2">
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
