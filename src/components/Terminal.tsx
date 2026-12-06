import type { ReactNode } from "react";

/**
 * A terminal window: dark in both themes, the one place the page uses monospace for
 * more than code, because it is pretending to be a shell.
 */
export const TERM = {
  bg: "#0E1729",
  bar: "#16223A",
  text: "#E6EBF2",
  dim: "#9AA7B8",
  prompt: "#5CC8B8",
} as const;

export function Terminal({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div
      className={`overflow-hidden rounded-[8px] border border-[#24314D] shadow-[0_18px_40px_-18px_rgba(14,23,41,0.55)] ${className}`}
      style={{ background: TERM.bg, color: TERM.text }}
    >
      <div className="flex items-center gap-3 px-4 py-2.5" style={{ background: TERM.bar }}>
        <span aria-hidden className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-[#E8693F]" />
          <span className="size-2.5 rounded-full bg-[#E8B13F]" />
          <span className="size-2.5 rounded-full bg-[#5CC8B8]" />
        </span>
        <span className="font-mono text-[12px]" style={{ color: TERM.dim }}>
          {title}
        </span>
      </div>
      <div className="px-5 py-5 sm:px-7 sm:py-6">{children}</div>
    </div>
  );
}

/** A `$ command` line. */
export function Prompt({ children }: { children: ReactNode }) {
  return (
    <p className="font-mono text-[14px]">
      <span style={{ color: TERM.prompt }}>michaelt244</span>
      <span style={{ color: TERM.dim }}> ~ $ </span>
      {children}
    </p>
  );
}
