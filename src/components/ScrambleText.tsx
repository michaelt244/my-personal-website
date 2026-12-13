"use client";

import { useEffect, useRef } from "react";
import { decodeMs, randomGlyph, settledCount } from "@/lib/scramble";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";

/** How often the glyphs change while the text decodes. */
const TICK_MS = 45;

/**
 * Text that scrambles into hacker glyphs and decodes itself left to right when it is
 * hovered or its link is focused. Each letter keeps its real width while a glyph is drawn
 * over it, so the text never shifts or rewraps, in any font. Screen readers only ever get
 * the real text.
 */
export function ScrambleText({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = usePrefersReducedMotion();

  useEffect(() => {
    const host = ref.current;
    if (!host || reduce) return;
    const duration = decodeMs(text.length);
    let frame = 0;
    let cells: { letter: HTMLSpanElement; glyph: HTMLSpanElement }[] = [];

    // While it decodes, every letter is a cell: the real letter, see-through, holds the
    // width and a glyph is drawn over it. Afterwards it is plain text again.
    const build = () => {
      host.textContent = "";
      cells = [];
      for (const part of text.split(/( )/)) {
        if (part === " ") {
          host.append(" ");
          continue;
        }
        const word = document.createElement("span");
        word.style.whiteSpace = "nowrap";
        for (const char of part) {
          const letter = document.createElement("span");
          letter.style.cssText = "position:relative;display:inline-block;color:transparent";
          letter.textContent = char;
          const glyph = document.createElement("span");
          glyph.className = "text-signal-ink";
          glyph.style.cssText = "position:absolute;inset:0;text-align:center";
          letter.append(glyph);
          word.append(letter);
          cells.push({ letter, glyph });
        }
        host.append(word);
      }
    };
    const finish = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      host.textContent = text;
    };
    const play = () => {
      cancelAnimationFrame(frame);
      build();
      let start = 0;
      let lastTick = -Infinity;
      const step = (now: number) => {
        start ||= now;
        const progress = (now - start) / duration;
        if (progress >= 1) return finish();
        if (now - lastTick >= TICK_MS) {
          lastTick = now;
          const settled = settledCount(cells.length, progress);
          cells.forEach(({ letter, glyph }, i) => {
            if (i < settled) {
              letter.style.color = "";
              glyph.textContent = "";
            } else glyph.textContent = randomGlyph();
          });
        }
        frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };

    const focusable = host.closest("a, button");
    host.addEventListener("pointerenter", play);
    focusable?.addEventListener("focus", play);
    return () => {
      host.removeEventListener("pointerenter", play);
      focusable?.removeEventListener("focus", play);
      finish();
    };
  }, [text, reduce]);

  return (
    <>
      <span ref={ref} aria-hidden>
        {text}
      </span>
      <span className="sr-only">{text}</span>
    </>
  );
}
