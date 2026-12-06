"use client";

import { useId, useState, type FormEvent, type KeyboardEvent } from "react";
import { profile } from "@/data/portfolio";
import { Prompt, Terminal, TERM } from "./Terminal";

/**
 * "Send me a message" as a shell: type, press Enter, and it opens in the visitor's own
 * email app, already addressed. Nothing is sent from the page itself.
 */
export function ContactTerminal() {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sent, setSent] = useState(false);
  const subjectId = useId();
  const bodyId = useId();

  const send = (e?: FormEvent) => {
    e?.preventDefault();
    const q = new URLSearchParams();
    q.set("subject", subject.trim() || "Hi Michael");
    if (body.trim()) q.set("body", body.trim());
    window.location.href = `mailto:${profile.email}?${q.toString().replace(/\+/g, "%20")}`;
    setSent(true);
  };
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) send(e);
  };

  return (
    <Terminal title="michael@scu: ~/contact">
      <form onSubmit={send} className="space-y-3">
        <Prompt>mail {profile.email}</Prompt>
        <label htmlFor={subjectId} className="flex items-baseline gap-3 font-mono text-[14px]">
          <span style={{ color: TERM.dim }}>Subject:</span>
          <input
            id={subjectId}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Hi Michael"
            className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-[#5B6880] focus-visible:underline focus-visible:decoration-[#5CC8B8] focus-visible:underline-offset-4"
            style={{ color: TERM.text, caretColor: TERM.prompt }}
          />
        </label>
        <label htmlFor={bodyId} className="sr-only">
          Message
        </label>
        <textarea
          id={bodyId}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={onKey}
          rows={4}
          placeholder="Type your message here…"
          className="block w-full resize-none bg-transparent font-mono text-[14px] leading-relaxed outline-none placeholder:text-[#5B6880] focus-visible:ring-1 focus-visible:ring-[#5CC8B8]/40"
          style={{ color: TERM.text, caretColor: TERM.prompt }}
        />
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#24314D] pt-3 font-mono text-[12px]" style={{ color: TERM.dim }}>
          <span aria-live="polite">
            {sent ? "Opening your email app…" : "Enter to send · Shift+Enter for a new line"}
          </span>
          <button
            type="submit"
            className="rounded-[4px] px-3 py-1.5 font-semibold text-[#0E1729] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5CC8B8]"
            style={{ background: TERM.prompt }}
          >
            send ↵
          </button>
        </div>
      </form>
    </Terminal>
  );
}
