/** Shared Tailwind class strings, so repeated UI treatments stay in sync. */

/** Keyboard focus ring used by every interactive element. */
export const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-ink focus-visible:ring-offset-2 focus-visible:ring-offset-ground";

const control = `inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-[3px] text-[15px] font-medium transition-colors ${focusRing}`;

/** Solid ink button: the one primary action in a group. */
export const primaryButton = `${control} bg-ink px-4 text-ground hover:bg-ink/85`;

/** Outlined button for secondary actions. */
export const secondaryButton = `${control} border border-ink/25 px-4 text-ink hover:border-ink`;

/** Square 40px icon button. */
export const iconButton = `${control} w-10 border border-ink/25 text-ink hover:border-ink`;

/** Tracked small caps used for labels and table heads. */
export const labelText = "font-label text-[11px] font-semibold uppercase tracking-[0.14em]";
