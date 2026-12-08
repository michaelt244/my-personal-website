"use client";

import { useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { profile } from "@/data/portfolio";
import { closedLink, Prompt, Terminal, TERM } from "./Terminal";

/**
 * "Send me a message" as a shell: write a note, press send (or Cmd/Ctrl+Enter), and a Gmail
 * draft to Michael opens in a new tab with it filled in. Enter makes a new line, as in any
 * email. A mailto link covers other mail apps. Nothing is sent from the page itself.
 */
export function ContactTerminal() {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sent, setSent] = useState(false);
  const subjectId = useId();
  const bodyId = useId();
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const ready = body.trim().length > 0;

  const subj = subject.trim() || "Hi Michael";
  const gmail = `https://mail.google.com/mail/?${new URLSearchParams({ view: "cm", to: profile.email, su: subj, body: body.trim() }).toString()}`;
  const mailto = `mailto:${profile.email}?${new URLSearchParams({ subject: subj, body: body.trim() }).toString().replace(/\+/g, "%20")}`;
  // Opens a ready-to-send Gmail draft in a new tab; the mail-app link covers everyone else.
  const send = (e?: FormEvent) => {
    e?.preventDefault();
    if (!ready) {
      bodyRef.current?.focus();
      return;
    }
    window.open(gmail, "_blank", "noopener,noreferrer");
    setSent(true);
  };
  // Enter in the subject moves on to the message rather than sending half a note.
  const onSubjectKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    bodyRef.current?.focus();
  };
  const onBodyKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send(e);
  };

  return (
    <Terminal
      title="michaelt244: ~/contact"
      name="contact"
      closedNote={
        <>
          or email me at{" "}
          <a href={`mailto:${profile.email}`} className={closedLink}>
            {profile.email}
          </a>
        </>
      }
    >
      <form onSubmit={send} className="space-y-3">
        <Prompt>mail {profile.email}</Prompt>
        <label htmlFor={subjectId} className="flex items-baseline gap-3 font-mono text-[14px]">
          <span style={{ color: TERM.dim }}>Subject:</span>
          <input
            id={subjectId}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            onKeyDown={onSubjectKey}
            enterKeyHint="next"
            placeholder="Hi Michael"
            className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-[#8A97AD] focus-visible:underline focus-visible:decoration-[#5CC8B8] focus-visible:underline-offset-4"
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
          ref={bodyRef}
          onKeyDown={onBodyKey}
          rows={4}
          placeholder="Type your message here…"
          className="block w-full resize-none bg-transparent font-mono text-[14px] leading-relaxed outline-none placeholder:text-[#8A97AD] focus-visible:ring-1 focus-visible:ring-[#5CC8B8]/40"
          style={{ color: TERM.text, caretColor: TERM.prompt }}
        />
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#24314D] pt-3 font-mono text-[12px]" style={{ color: TERM.dim }}>
          <span aria-live="polite">
            {sent ? (
              "Opening Gmail in a new tab… didn't open?"
            ) : (
              <span className="hidden pointer-fine:inline">Cmd/Ctrl+Enter to send ·</span>
            )}{" "}
            <a href={mailto} className="text-[#5CC8B8] underline underline-offset-4">
              {sent ? "Use your mail app" : "or use your mail app"}
            </a>
          </span>
          <button
            type="submit"
            disabled={!ready}
            className="rounded-[4px] px-3 py-1.5 font-semibold text-[#0E1729] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5CC8B8]"
            style={{ background: TERM.prompt }}
          >
            send in Gmail ↵
          </button>
        </div>
      </form>
    </Terminal>
  );
}
