"use client";

import Image from "next/image";
import { useState } from "react";
import { focusRing } from "@/lib/styles";

export type Photo = { src: string; alt: string; caption?: string };

/**
 * A small stack of square prints: the top one shows, the edges of the next two peek out
 * behind it, and a click (or Enter) sends the top print to the back.
 */
export function PhotoStack({ photos, sizes, className = "" }: { photos: Photo[]; sizes: string; className?: string }) {
  const [top, setTop] = useState(0);
  const n = photos.length;
  const current = photos[top];

  return (
    <figure className={className}>
      <button
        type="button"
        onClick={() => setTop((t) => (t + 1) % n)}
        disabled={n < 2}
        aria-label={n > 1 ? `Photo ${top + 1} of ${n}: ${current.alt}. Show the next photo.` : current.alt}
        className={`relative block aspect-square w-full enabled:cursor-pointer ${focusRing}`}
      >
        {photos.map((p, i) => {
          const depth = (i - top + n) % n; // 0 is on top
          if (depth > 2) return null;
          return (
            <Image
              key={p.src}
              src={p.src}
              alt=""
              width={900}
              height={900}
              sizes={sizes}
              className="absolute inset-0 size-full rounded-[4px] border-4 border-[#E6EBF2] object-cover shadow-[0_10px_24px_-12px_rgba(0,0,0,0.7)] transition-transform duration-300 ease-out motion-reduce:transition-none"
              style={{
                zIndex: n - depth,
                transform: depth === 0 ? "rotate(-1.5deg)" : `translate(${depth * -10}px, ${depth * -6}px) rotate(${depth * -3}deg)`,
                filter: depth === 0 ? undefined : "brightness(0.65)",
              }}
            />
          );
        })}
      </button>
      <figcaption className="mt-4 text-center font-mono text-[12px] leading-relaxed text-[#9AA7B8]">
        {current.caption && <span className="block text-[#E6EBF2]">{current.caption}</span>}
        {n > 1 && (
          <span aria-hidden>
            {top + 1} / {n} · click for the next one
          </span>
        )}
      </figcaption>
    </figure>
  );
}
