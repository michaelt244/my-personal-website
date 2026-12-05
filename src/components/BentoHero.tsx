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
            <p className="font-mono text-xs uppercase tracking-widest text-muted">
              {profile.status}
            </p>
            <h1 className="mt-5 font-display text-5xl font-extrabold leading-[1.02] tracking-[-0.03em] sm:text-6xl lg:text-7xl">
              Hi, I&apos;m Michael. I build{" "}
              <em className="font-serif font-normal italic text-emerald">reliable</em>{" "}
              systems.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              {profile.bio}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <CopyEmailButton variant="full" />
            <a
              href={profile.resume}
              className={`inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-medium transition-colors hover:border-fg ${ring}`}
            >
              <FileText className="size-4" aria-hidden /> Resume
            </a>
            <a
              href={profile.github}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-2.5 text-sm font-medium text-muted hover:text-fg ${ring}`}
            >
              GitHub <ArrowUpRight className="size-3.5" aria-hidden />
            </a>
            <a
              href={profile.linkedin}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-2.5 text-sm font-medium text-muted hover:text-fg ${ring}`}
            >
              LinkedIn <ArrowUpRight className="size-3.5" aria-hidden />
            </a>
          </div>
        </motion.div>

        <div className="grid gap-4 lg:col-span-4">
          <motion.div
            {...item(1)}
            className="rounded-3xl bg-emerald p-6 text-[#04261b]"
          >
            <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest">
              <span className="size-2 rounded-full bg-[#04261b]" aria-hidden /> Currently
            </p>
            <p className="mt-4 font-display text-2xl font-bold tracking-[-0.03em]">
              {currently.company}
            </p>
            <p className="text-sm font-medium">{currently.role}</p>
            <p className="mt-3 text-sm leading-relaxed">{currently.focus}</p>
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
