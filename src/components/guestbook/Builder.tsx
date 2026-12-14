"use client";

import { type FormEvent, type ReactNode, useRef, useState } from "react";
import {
  BODIES,
  BOTTOMS,
  CLOTHES,
  DEFAULT_FIGURE,
  type Entry,
  FACES,
  type Field,
  type Figure,
  HAIR_COLORS,
  HAIR_STYLES,
  ITEMS,
  LABELS,
  MESSAGE_MAX,
  NAME_MAX,
  parseEntry,
  randomFigure,
  SKIN_TONES,
  TOPS,
} from "@/lib/guestbook";
import { boxFaces } from "@/lib/iso";
import { dangerButton, focusRing, primaryButton, secondaryButton } from "@/lib/styles";
import { FIGURE_TOP, Minifig } from "./Minifig";

const capital = (s: string) => s[0].toUpperCase() + s.slice(1);
const legend = "mb-2 font-mono text-[12px] uppercase tracking-[0.08em] text-ink-2";
const input = `w-full rounded-[3px] border border-ink bg-ground px-3 py-2 text-[15px] text-ink placeholder:text-ink-2 ${focusRing}`;

/** One choice in a group: a real radio button, drawn as a swatch or a word. */
function Choice({ name, value, checked, onChange, label, color }: { name: string; value: string; checked: boolean; onChange: () => void; label: string; color?: string }) {
  return (
    <label className="relative cursor-pointer">
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="peer sr-only" />
      {color ? (
        <span
          title={label}
          className="block size-7 rounded-full border border-ink ring-offset-2 ring-offset-ground peer-checked:ring-2 peer-checked:ring-ink peer-focus-visible:ring-2 peer-focus-visible:ring-signal-ink"
          style={{ background: color }}
        />
      ) : (
        <span className="block rounded-[3px] border border-ink px-2.5 py-1 font-mono text-[12px] text-ink peer-checked:bg-ink peer-checked:text-ground peer-focus-visible:ring-2 peer-focus-visible:ring-signal-ink peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-ground">
          {label}
        </span>
      )}
      {color && <span className="sr-only">{label}</span>}
    </label>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className={legend}>{title}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

// Room for the figure and whatever stands beside it, on a small tile.
const tile = boxFaces(-0.7, -0.7, -0.25, 2.25, 1.6, 0.25);
const PREVIEW = { x: -50, y: FIGURE_TOP - 14, w: 108, h: -FIGURE_TOP + 66 };

type Props = {
  open: boolean;
  /** A figure this browser owns, to change or remove instead of posting a new one. */
  editing: { entry: Entry; key: string } | null;
  onClose: () => void;
  onPosted: (entry: Entry, key: string) => void;
  onSaved: (entry: Entry) => void;
  onRemoved: (id: number) => void;
};

/**
 * The figure builder in a modal dialog: pick each part, write a name and a message, and
 * post, or change or remove a figure posted from this browser. Checked here first with the
 * same rules the server uses, so most mistakes never leave.
 */
export function Builder({ open, editing, onClose, onPosted, onSaved, onRemoved }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [figure, setFigure] = useState<Figure>(editing?.entry.figure ?? DEFAULT_FIGURE);
  const [name, setName] = useState(editing?.entry.name ?? "");
  const [message, setMessage] = useState(editing?.entry.message ?? "");
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<{ field?: Field; text: string } | null>(null);
  const [sending, setSending] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  // The dialog opens and closes with `open`; Escape and the backdrop close it through `onClose`.
  const sync = (el: HTMLDialogElement | null) => {
    dialog.current = el;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  };

  const set = <K extends keyof Figure>(key: K, value: Figure[K]) => setFigure((f) => ({ ...f, [key]: value }));

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const website = new FormData(e.currentTarget).get("website");
    const parsed = parseEntry({ name, message, figure });
    if (!parsed.ok) {
      setError({ field: parsed.field, text: parsed.error });
      (parsed.field === "name" ? nameRef : messageRef).current?.focus();
      return;
    }
    setSending(true);
    setError(null);
    try {
      const response = await fetch("/api/guestbook", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...parsed.value, website, ...(editing && { id: editing.entry.id, key: editing.key }) }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError({ field: body.field, text: body.error ?? "Something went wrong. Try again." });
        if (body.field === "name") nameRef.current?.focus();
        if (body.field === "message") messageRef.current?.focus();
        return;
      }
      if (editing) return onSaved(body.entry);
      setMessage("");
      onPosted(body.entry, body.key);
    } catch {
      setError({ text: "Couldn't reach the park. Check your connection and try again." });
    } finally {
      setSending(false);
    }
  }

  async function remove() {
    if (!editing || sending) return;
    setSending(true);
    setError(null);
    try {
      const response = await fetch("/api/guestbook", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editing.entry.id, key: editing.key }),
      });
      if (response.ok) return onRemoved(editing.entry.id);
      const body = await response.json().catch(() => ({}));
      setError({ text: body.error ?? "Something went wrong. Try again." });
      setConfirming(false);
    } catch {
      setError({ text: "Couldn't reach the park. Check your connection and try again." });
    } finally {
      setSending(false);
    }
  }

  return (
    <dialog
      ref={sync}
      aria-labelledby="builder-title"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(880px,calc(100vw-2rem))] overflow-y-auto rounded-[8px] border border-ink bg-ground p-0 text-ink shadow-[6px_6px_0_var(--ink)] backdrop:bg-[#0b1220]/50"
    >
      <form onSubmit={submit} className="p-5 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <h3 id="builder-title" className="text-2xl font-semibold leading-tight">
            {editing ? "Edit your figure" : "Build your figure"}
          </h3>
          <button type="button" onClick={onClose} aria-label="Close" className={`grid size-9 place-items-center rounded-[3px] border border-ink text-lg leading-none ${focusRing}`}>
            ×
          </button>
        </div>

        <div className="mt-6 grid gap-8 md:grid-cols-[260px_minmax(0,1fr)]">
          {/* The preview stays in view while the choices scroll past: a strip pinned to the top on phones, a column beside them on wider screens. */}
          <div className="sticky top-0 z-10 -mx-5 -mt-2 flex items-center gap-4 border-b border-line bg-ground px-5 py-2 sm:-mx-7 sm:px-7 md:mx-0 md:mt-0 md:flex-col md:self-start md:border-0 md:px-0 md:py-0">
            <svg viewBox={`${PREVIEW.x} ${PREVIEW.y} ${PREVIEW.w} ${PREVIEW.h}`} className="h-32 w-auto shrink-0 md:h-72 md:w-full md:max-w-[260px]" role="img" aria-label="Your figure">
              <g strokeLinejoin="round">
                <polygon points={tile.left} fill="var(--block-left)" stroke="var(--edge)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
                <polygon points={tile.right} fill="var(--block-right)" stroke="var(--edge)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
                <polygon points={tile.top} fill="var(--plate)" stroke="var(--edge)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
              </g>
              <Minifig figure={figure} />
            </svg>
            <button type="button" onClick={() => setFigure(randomFigure())} className={`${secondaryButton} flex-1 md:w-full md:max-w-[260px] md:flex-none`}>
              Shuffle
            </button>
          </div>

          <div className="space-y-5">
            <Group title="Body">
              {BODIES.map((v) => (
                <Choice key={v} name="body" value={v} label={LABELS[v]} checked={figure.body === v} onChange={() => set("body", v)} />
              ))}
            </Group>
            <Group title="Hair">
              {HAIR_STYLES.map((v) => (
                <Choice key={v} name="hair" value={v} label={LABELS[v]} checked={figure.hair === v} onChange={() => set("hair", v)} />
              ))}
            </Group>
            {figure.hair !== "bald" && (
              <Group title="Hair colour">
                {(Object.keys(HAIR_COLORS) as Figure["hairColor"][]).map((v) => (
                  <Choice key={v} name="hairColor" value={v} label={capital(v)} color={HAIR_COLORS[v]} checked={figure.hairColor === v} onChange={() => set("hairColor", v)} />
                ))}
              </Group>
            )}
            <Group title="Skin">
              {(Object.keys(SKIN_TONES) as Figure["skin"][]).map((v, i) => (
                <Choice key={v} name="skin" value={v} label={`Skin tone ${i + 1}`} color={SKIN_TONES[v]} checked={figure.skin === v} onChange={() => set("skin", v)} />
              ))}
            </Group>
            <Group title="Face">
              {FACES.map((v) => (
                <Choice key={v} name="face" value={v} label={LABELS[v]} checked={figure.face === v} onChange={() => set("face", v)} />
              ))}
            </Group>
            <Group title="Top">
              {TOPS.map((v) => (
                <Choice key={v} name="top" value={v} label={LABELS[v]} checked={figure.top === v} onChange={() => set("top", v)} />
              ))}
            </Group>
            <Group title="Top colour">
              {(Object.keys(CLOTHES) as Figure["shirt"][]).map((v) => (
                <Choice key={v} name="shirt" value={v} label={capital(v)} color={CLOTHES[v]} checked={figure.shirt === v} onChange={() => set("shirt", v)} />
              ))}
            </Group>
            <Group title="Bottom">
              {BOTTOMS.map((v) => (
                <Choice key={v} name="bottom" value={v} label={LABELS[v]} checked={figure.bottom === v} onChange={() => set("bottom", v)} />
              ))}
            </Group>
            <Group title="Bottom colour">
              {(Object.keys(CLOTHES) as Figure["pants"][]).map((v) => (
                <Choice key={v} name="pants" value={v} label={capital(v)} color={CLOTHES[v]} checked={figure.pants === v} onChange={() => set("pants", v)} />
              ))}
            </Group>
            <Group title="Gear">
              {ITEMS.map((v) => (
                <Choice key={v} name="item" value={v} label={LABELS[v]} checked={figure.item === v} onChange={() => set("item", v)} />
              ))}
            </Group>

            <div className="grid gap-4 border-t border-line pt-5">
              <label className="block">
                <span className={legend}>Name</span>
                <input
                  ref={nameRef}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={NAME_MAX}
                  autoComplete="nickname"
                  placeholder="What should people call you?"
                  aria-invalid={error?.field === "name" || undefined}
                  aria-describedby={error?.field === "name" ? "builder-error" : undefined}
                  className={`${input} mt-2`}
                />
              </label>
              <label className="block">
                <span className="flex items-baseline justify-between">
                  <span className={legend}>Message</span>
                  <span className="font-mono text-[12px] text-ink-2" aria-hidden>
                    {[...message].length}/{MESSAGE_MAX}
                  </span>
                </span>
                <textarea
                  ref={messageRef}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  maxLength={MESSAGE_MAX}
                  rows={3}
                  placeholder="Say hi, share a tip, or tell me what you're building"
                  aria-invalid={error?.field === "message" || undefined}
                  aria-describedby={error?.field === "message" ? "builder-error" : undefined}
                  className={`${input} mt-2 resize-none`}
                />
              </label>
              {/* Only bots fill this in: it is off screen and skipped by keyboards and screen readers. */}
              <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] size-px opacity-0" />
            </div>

            <p id="builder-error" role="alert" className="min-h-5 text-[14px] text-[#a93a31] dark:text-[#f08a6b]">
              {error?.text}
            </p>
            {/* Pinned to the bottom on phones, so joining never means scrolling back down. */}
            <div className="sticky bottom-0 z-10 -mx-5 flex flex-wrap gap-3 border-t border-line bg-ground px-5 py-3 sm:-mx-7 sm:px-7 md:static md:mx-0 md:border-0 md:p-0">
              <button type="submit" disabled={sending} className={`${primaryButton} disabled:opacity-60`}>
                {editing ? (sending ? "Saving..." : "Save changes") : sending ? "Joining..." : "Join the park"}
              </button>
              <button type="button" onClick={onClose} className={secondaryButton}>
                Cancel
              </button>
              {/* Removing asks once more, since it can't be undone. */}
              {editing && (
                <div className="flex flex-wrap items-center gap-3 sm:ml-auto">
                  {confirming ? (
                    <>
                      <span className="text-[14px] text-ink-2">Remove it for good?</span>
                      <button type="button" onClick={remove} disabled={sending} className={`${dangerButton} disabled:opacity-60`}>
                        {sending ? "Removing..." : "Yes, remove"}
                      </button>
                      <button type="button" onClick={() => setConfirming(false)} className={secondaryButton}>
                        Keep it
                      </button>
                    </>
                  ) : (
                    <button type="button" onClick={() => setConfirming(true)} className={dangerButton}>
                      Remove mine
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </form>
    </dialog>
  );
}
