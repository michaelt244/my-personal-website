"use client";

import { useEffect, useRef } from "react";
import type { Media, Project } from "@/data/portfolio";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";

export type Tint = Project["tint"];

/**
 * Per-tint palette. Soft pastel washes in light mode, deep low-chroma washes
 * that sit on the #15171C surface in dark mode. `text` is AA on both cards.
 * `glow` is the hover border + soft shadow for cards showing that project.
 */
export const tints: Record<
  Tint,
  { wash: string; text: string; line: string; dot: string; glow: string }
> = {
  indigo: {
    wash: "from-indigo-100 via-indigo-50 to-white dark:from-indigo-950 dark:via-[#181a30] dark:to-[#15171C]",
    text: "text-indigo-700 dark:text-indigo-300",
    line: "text-indigo-400/60 dark:text-indigo-400/30",
    dot: "bg-indigo-500",
    glow: "hover:border-[rgb(99_102_241/0.45)] hover:shadow-[0_20px_44px_-24px_rgb(99_102_241/0.55)]",
  },
  amber: {
    wash: "from-amber-100 via-orange-50 to-white dark:from-amber-950 dark:via-[#271d14] dark:to-[#15171C]",
    text: "text-amber-700 dark:text-amber-300",
    line: "text-amber-500/60 dark:text-amber-400/30",
    dot: "bg-amber-500",
    glow: "hover:border-[rgb(245_158_11/0.45)] hover:shadow-[0_20px_44px_-24px_rgb(245_158_11/0.55)]",
  },
  teal: {
    wash: "from-teal-100 via-emerald-50 to-white dark:from-teal-950 dark:via-[#13231f] dark:to-[#15171C]",
    text: "text-teal-700 dark:text-teal-300",
    line: "text-teal-500/60 dark:text-teal-400/30",
    dot: "bg-teal-500",
    glow: "hover:border-[rgb(20_184_166/0.45)] hover:shadow-[0_20px_44px_-24px_rgb(20_184_166/0.55)]",
  },
  coral: {
    wash: "from-orange-100 via-rose-50 to-white dark:from-[#3d1a12] dark:via-[#261816] dark:to-[#15171C]",
    text: "text-orange-700 dark:text-orange-300",
    line: "text-orange-400/60 dark:text-orange-400/30",
    dot: "bg-[#FB7259]",
    glow: "hover:border-[rgb(251_114_89/0.45)] hover:shadow-[0_20px_44px_-24px_rgb(251_114_89/0.55)]",
  },
  slate: {
    wash: "from-slate-200 via-slate-100 to-white dark:from-slate-800 dark:via-[#1a1d24] dark:to-[#15171C]",
    text: "text-slate-600 dark:text-slate-300",
    line: "text-slate-400/70 dark:text-slate-400/30",
    dot: "bg-slate-500",
    glow: "hover:border-[rgb(100_116_139/0.45)] hover:shadow-[0_20px_44px_-24px_rgb(100_116_139/0.55)]",
  },
};

export type MediaBadge = Project["badge"];

const badgeStyles: Record<MediaBadge["kind"], string> = {
  award: "border-amber/30 bg-amber-pill text-[#B45309] dark:text-amber",
  metric: "border-cobalt bg-cobalt text-white",
};

/** Decorative terminal shown when a project has no demo media yet. */
function TerminalMotif({ path, lines }: { path: string; lines: string[] }) {
  return (
    <div className="absolute bottom-[9%] left-[6%] w-[64%] overflow-hidden rounded-xl border border-black/5 bg-white/85 font-mono text-[max(9px,1.9cqw)] leading-[1.7] text-[#141413] shadow-[0_18px_40px_-18px_rgb(20_20_19/0.35)] backdrop-blur-sm dark:border-white/10 dark:bg-[#0D0E11]/80 dark:text-[#F3F4F6] dark:shadow-[0_18px_40px_-18px_rgb(0_0_0/0.8)]">
      <div className="flex items-center gap-[0.5em] border-b border-black/5 px-[1em] py-[0.55em] dark:border-white/10">
        <span className="size-[0.7em] rounded-full bg-[#FF5F57]" />
        <span className="size-[0.7em] rounded-full bg-[#FEBC2E]" />
        <span className="size-[0.7em] rounded-full bg-[#28C840]" />
        <span className="ml-[0.6em] truncate text-[#5C5B57] dark:text-[#9A9CA6]">{path}</span>
      </div>
      <div className="px-[1em] py-[0.7em]">
        {lines.map((l, i) => (
          <p
            key={i}
            className={`truncate ${i > 1 ? "hidden @sm:block" : ""} ${l.startsWith("$") ? "" : "text-[#5C5B57] dark:text-[#9A9CA6]"}`}
          >
            {l.startsWith("$") ? (
              <>
                <span className="opacity-50">$</span>
                {l.slice(1)}
              </>
            ) : (
              l
            )}
          </p>
        ))}
      </div>
    </div>
  );
}

/** Concentric rings + crosshair, drawn in the tint's line colour. */
function RingsMotif({ className }: { className: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      stroke="currentColor"
      strokeWidth="0.75"
      className={`absolute -right-[12%] -top-[28%] w-[62%] ${className}`}
    >
      {[24, 44, 64, 84, 98].map((r) => (
        <circle key={r} cx="100" cy="100" r={r} />
      ))}
      <path d="M100 0v200M0 100h200" strokeDasharray="2 4" />
      <circle cx="100" cy="100" r="3" fill="currentColor" stroke="none" />
    </svg>
  );
}

/**
 * Muted demo loop that only loads and plays while on screen. The markup never
 * carries `autoplay` (so the browser can't fetch hidden copies, and SSR matches
 * every client); playback is driven by an IntersectionObserver instead. Copies
 * inside `display:none` layouts never intersect, so they never download.
 * Reduced-motion visitors get native controls and no automatic playback.
 */
function DemoVideo({ media }: { media: Media }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduce = usePrefersReducedMotion();

  useEffect(() => {
    const video = ref.current;
    if (!video || reduce || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(video);
    return () => {
      io.disconnect();
      video.pause();
    };
  }, [reduce]);

  return (
    <video
      ref={ref}
      src={media.src}
      poster={media.poster}
      aria-label={media.alt}
      className="absolute inset-0 size-full object-cover"
      preload="none"
      muted
      loop
      playsInline
      controls={reduce}
    />
  );
}

export function ProjectMedia({
  title,
  tint,
  media,
  badge,
  terminal,
  className = "",
}: {
  title: string;
  tint: Tint;
  media?: Project["media"];
  badge?: MediaBadge;
  /** Placeholder terminal: window path + lines (lines starting with "$" render as commands). */
  terminal: { path: string; lines: string[] };
  className?: string;
}) {
  const t = tints[tint];

  return (
    // aspect-video reserves the 16:9 box up front, so media never shifts layout.
    <div
      className={`@container relative aspect-video w-full overflow-hidden rounded-2xl bg-linear-to-br ${t.wash} ${className}`}
    >
      {media ? (
        media.type === "video" ? (
          <DemoVideo media={media} />
        ) : (
          // Plain <img>: local /public media at a fixed 16:9 box; next/image adds nothing here.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={media.src}
            alt={media.alt}
            className="absolute inset-0 size-full object-cover"
            loading="lazy"
            decoding="async"
          />
        )
      ) : (
        <div aria-hidden className="absolute inset-0" data-placeholder={title}>
          <div
            className={`absolute inset-0 opacity-40 [background-image:radial-gradient(currentColor_1px,transparent_1px)] [background-size:16px_16px] [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_65%)] ${t.line}`}
          />
          <RingsMotif className={t.line} />
          <TerminalMotif path={terminal.path} lines={terminal.lines} />
        </div>
      )}

      {badge && (
        <span
          className={`absolute left-3 top-3 inline-flex max-w-[calc(100%-1.5rem)] items-center rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium shadow-sm backdrop-blur-sm sm:left-4 sm:top-4 sm:text-xs ${badgeStyles[badge.kind]}`}
        >
          <span className="truncate">{badge.label}</span>
        </span>
      )}
    </div>
  );
}
