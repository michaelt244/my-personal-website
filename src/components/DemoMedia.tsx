"use client";

import { useEffect, useRef } from "react";
import type { Media } from "@/data/portfolio";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";

/**
 * A project's real demo (screenshot or clip) in a fixed 16:9 box. Videos never
 * autoplay from markup; they play only while on screen, and reduced-motion
 * visitors get native controls instead.
 */
export function DemoMedia({ media }: { media: Media }) {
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
    <div className="relative aspect-video w-full overflow-hidden rounded-[3px] border border-line bg-plate">
      {media.type === "video" ? (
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
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- local /public media in a fixed box
        <img
          src={media.src}
          alt={media.alt}
          className="absolute inset-0 size-full object-cover"
          loading="lazy"
          decoding="async"
        />
      )}
    </div>
  );
}
