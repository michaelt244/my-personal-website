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
            onChange={(e) => {
              setSubject(e.target.value);
              setSent(false);
            }}
            onKeyDown={onSubjectKey}
            enterKeyHint="next"
            placeholder="Hi Michael"
            className="min-w-0 flex-1 bg-transparent outline-none [caret-shape:block] placeholder:text-[#8A97AD]"
            style={{ color: TERM.text, caretColor: TERM.prompt }}
          />
        </label>
        <label htmlFor={bodyId} className="sr-only">
          Message
        </label>
        <textarea
          id={bodyId}
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            setSent(false);
          }}
          ref={bodyRef}
          onKeyDown={onBodyKey}
          rows={4}
          placeholder="Type your message here…"
          className="block w-full resize-none bg-transparent font-mono text-[14px] leading-relaxed outline-none [caret-shape:block] placeholder:text-[#8A97AD]"
          style={{ color: TERM.text, caretColor: TERM.prompt }}
        />
        {/* What `mail` prints once a message is finished, then where it went. */}
        {/* Always present, so screen readers announce the line when it appears. */}
        <div aria-live="polite" className="font-mono text-[13px] leading-relaxed">
          {sent && (
            <>
              <p style={{ color: TERM.dim }}>EOT</p>
              <p>
                Opening a Gmail draft in a new tab. Didn&apos;t open?{" "}
                <a href={mailto} className="text-[#5CC8B8] underline decoration-[#5CC8B8]/40 underline-offset-4 hover:decoration-[#5CC8B8]">
                  Use your mail app
                </a>
              </p>
            </>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 pt-1 font-mono text-[12.5px]" style={{ color: TERM.dim }}>
          <span>
            <span className="hidden pointer-fine:inline">⌘/ctrl ↵ sends</span>
            {/* Once sent, the line above already offers the mail app. */}
            {!sent && (
              <>
                <span className="hidden pointer-fine:inline"> · </span>
                <a href={mailto} className="underline decoration-[#9AA7B8]/40 underline-offset-4 hover:text-[#E6EBF2] hover:decoration-current">
                  or use your mail app
                </a>
              </>
            )}
          </span>
          {/* Terminal text rather than a filled button: bright when there is something to send. */}
          <button
            type="submit"
            disabled={!ready}
            className="-my-2 py-2 font-mono text-[13px] enabled:hover:underline enabled:hover:underline-offset-4 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5CC8B8]"
            style={{ color: ready ? TERM.prompt : TERM.dim }}
          >
            [ send in gmail ↵ ]
          </button>
        </div>
      </form>
    </Terminal>
  );
}
