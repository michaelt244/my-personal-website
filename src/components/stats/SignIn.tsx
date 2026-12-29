"use client";

import { type FormEvent, useState } from "react";
import { labelText, primaryButton } from "@/lib/styles";

/** What to say for each reason the sign-in route gives. */
const MESSAGES: Record<string, string> = {
  wrong: "That's not it.",
  wait: "Too many tries. Wait 15 minutes.",
  off: "Stats aren't set up yet.",
  denied: "That didn't go through. Try again from this page.",
};

export function signInMessage(reason: string): string {
  return Object.hasOwn(MESSAGES, reason) ? MESSAGES[reason] : "Something went wrong. Try again.";
}

/**
 * Sends the password with fetch (so Vercel BotID can vouch for the browser), never in a URL.
 * On success the page reloads and the server, now seeing the session cookie, renders the stats.
 */
export function SignIn() {
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch("/api/stats/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: form.get("password"), website: form.get("website") }),
      });
      if (response.ok) {
        window.location.reload();
        return;
      }
      const body = (await response.json().catch(() => ({}))) as { error?: string };
      setMessage(signInMessage(body.error ?? ""));
    } catch {
      setMessage(signInMessage(""));
    }
    setBusy(false);
  }

  return (
    <form method="post" action="/api/stats/login" onSubmit={submit} className="relative flex max-w-sm flex-col gap-3">
      <label htmlFor="stats-password" className={labelText}>
        Password
      </label>
      <input
        id="stats-password"
        type="password"
        name="password"
        required
        autoComplete="current-password"
        autoFocus
        className="h-10 rounded-[2px] border border-ink bg-ground px-3 text-[15px] text-ink"
      />
      {/* A trap for bots: hidden from people and screen readers, out of the tab order. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="stats-website">Website</label>
        <input id="stats-website" type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>
      {message && (
        <p role="alert" className="text-sm text-alert">
          {message}
        </p>
      )}
      <button type="submit" disabled={busy} className={`${primaryButton} self-start disabled:opacity-60`}>
        {busy ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
