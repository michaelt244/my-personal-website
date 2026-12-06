"use client";

import Image from "next/image";
import { useState } from "react";
import { focusRing } from "@/lib/styles";

/** Photos in the about terminal, newest-first. Add more here; each needs a 4:5 crop in /public. */
const PHOTOS = [
  { src: "/me-headshot.jpg", alt: "Headshot of Michael", w: 640, h: 800 },
  { src: "/me-crab.jpg", alt: "Michael on a pier at night, holding a crab", w: 800, h: 1000 },
];

/**
 * A small stack of prints: the top one shows, the edges of the rest peek out behind it,
 * and a click (or Enter) moves the top print to the back.
 */
export function PhotoStack({ className = "" }: { className?: string }) {
  const [top, setTop] = useState(0);
  const n = PHOTOS.length;
  const next = () => setTop((t) => (t + 1) % n);

  return (
    <div className={className}>
      <button
        type="button"
        onClick={next}
        aria-label={`Photo ${top + 1} of ${n}: ${PHOTOS[top].alt}. Show the next photo.`}
        className={`group relative block aspect-[4/5] w-full cursor-pointer ${focusRing}`}
      >
        {PHOTOS.map((p, i) => {
          const depth = (i - top + n) % n; // 0 is on top
          return (
            <Image
              key={p.src}
              src={p.src}
              alt=""
              width={p.w}
              height={p.h}
              priority={i === 0}
              sizes="(min-width: 1024px) 320px, 280px"
              className="absolute inset-0 size-full rounded-[6px] border-4 border-[#E6EBF2] object-cover shadow-[0_10px_24px_-12px_rgba(0,0,0,0.7)] transition-transform duration-300 ease-out motion-reduce:transition-none"
              style={{
                zIndex: n - depth,
                transform:
                  depth === 0
                    ? "rotate(-1.5deg)"
                    : `translate(${depth * 10}px, ${depth * -6}px) rotate(${depth * 3}deg)`,
                filter: depth === 0 ? undefined : "brightness(0.7)",
              }}
            />
          );
        })}
      </button>
      {n > 1 && (
        <p className="mt-4 text-center font-mono text-[12px] text-[#9AA7B8]" aria-hidden>
          {top + 1} / {n} · click for the next one
        </p>
      )}
    </div>
  );
}
