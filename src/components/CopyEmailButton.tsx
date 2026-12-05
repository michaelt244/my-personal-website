"use client";

import { Check, Copy, Mail } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/data/portfolio";
import { copyText } from "@/lib/copy";
import { focusRing, iconButton } from "@/lib/styles";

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

  const Icon = status === "copied" ? Check : variant === "icon" ? Mail : Copy;

  return (
    <span className={variant === "icon" ? "contents" : "inline-flex flex-col items-start gap-1"}>
      <button
        type="button"
        onClick={onClick}
        aria-label={variant === "icon" ? `Copy email address ${profile.email}` : undefined}
        className={
          variant === "icon"
            ? `${iconButton} hover:border-emerald ${focusRing}`
            : `inline-flex items-center gap-2 rounded-full bg-fg px-5 py-2.5 text-sm font-medium text-bg transition-transform hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${focusRing}`
        }
      >
        <Icon className="size-4" aria-hidden />
        {variant === "full" && <span>{profile.email}</span>}
      </button>
      <span
        aria-live="polite"
        className={`font-mono text-xs text-muted ${variant === "icon" ? `w-full break-words ${status === "idle" ? "" : "mt-2"}` : ""}`}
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
