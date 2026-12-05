"use client";

import { Check, Copy, Mail } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/data/portfolio";
import { copyText } from "@/lib/copy";
import { iconButton, primaryButton, secondaryButton } from "@/lib/styles";

type Status = "idle" | "copied" | "failed";

/**
 * Copies the email address. If the clipboard is unavailable it opens a mailto:
 * link and shows the address as selectable text, so it is never a silent no-op.
 */
export function CopyEmailButton({
  variant = "full",
  tone = "secondary",
}: {
  variant?: "icon" | "full";
  tone?: "primary" | "secondary";
}) {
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
  const look = variant === "icon" ? iconButton : tone === "primary" ? primaryButton : secondaryButton;

  return (
    <span className={variant === "icon" ? "contents" : "inline-flex flex-col items-start gap-1.5"}>
      <button
        type="button"
        onClick={onClick}
        aria-label={variant === "icon" ? `Copy email address ${profile.email}` : undefined}
        className={look}
      >
        <Icon className="size-4" aria-hidden />
        {variant === "full" && <span>{profile.email}</span>}
      </button>
      <span
        aria-live="polite"
        className={`text-sm text-ink-2 ${variant === "icon" ? `w-full break-words ${status === "idle" ? "" : "mt-2"}` : ""}`}
      >
        {status === "copied" && "Copied to clipboard"}
        {status === "failed" && (
          <>
            Couldn&apos;t copy. Email me at{" "}
            <a href={`mailto:${profile.email}`} className="select-all text-ink underline">
              {profile.email}
            </a>
          </>
        )}
      </span>
    </span>
  );
}
