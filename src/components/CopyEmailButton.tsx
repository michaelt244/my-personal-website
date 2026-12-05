"use client";

import { Check, Copy, Mail } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/data/portfolio";
import { copyText } from "@/lib/copy";

type Status = "idle" | "copied" | "failed";

export function CopyEmailButton({ variant = "full" }: { variant?: "icon" | "full" }) {
  const [status, setStatus] = useState<Status>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  async function onClick() {
    const ok = await copyText(profile.email);
    if (timer.current) clearTimeout(timer.current);
    if (ok) {
      setStatus("copied");
      timer.current = setTimeout(() => setStatus("idle"), 2000);
    } else {
      setStatus("failed");
      window.location.href = `mailto:${profile.email}`;
    }
  }

  const ring =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 focus-visible:ring-offset-bg";
  const Icon = status === "copied" ? Check : variant === "icon" ? Mail : Copy;

  return (
    <span className={variant === "icon" ? "relative inline-flex" : "inline-flex flex-col items-start gap-1"}>
      <button
        type="button"
        onClick={onClick}
        aria-label={variant === "icon" ? `Copy email address ${profile.email}` : undefined}
        className={
          variant === "icon"
            ? `inline-flex size-10 items-center justify-center rounded-full border border-border bg-card text-fg transition-colors hover:border-emerald ${ring}`
            : `inline-flex items-center gap-2 rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-bg transition-transform hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${ring}`
        }
      >
        <Icon className="size-4" aria-hidden />
        {variant === "full" && <span>{profile.email}</span>}
      </button>
      <span
        aria-live="polite"
        className={`font-mono text-xs text-muted ${variant === "icon" ? "absolute left-0 top-full mt-1 whitespace-nowrap" : ""}`}
      >
        {status === "copied" && "Copied to clipboard!"}
        {status === "failed" && (
          <>
            Copy blocked, email me at{" "}
            <a href={`mailto:${profile.email}`} className="select-all underline">
              {profile.email}
            </a>
          </>
        )}
      </span>
    </span>
  );
}
