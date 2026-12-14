/** Shared Tailwind class strings, so repeated UI treatments stay in sync. */

/** Keyboard focus ring used by every interactive element. */
export const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal-ink focus-visible:ring-offset-2 focus-visible:ring-offset-ground";

/** Every button sits on a solid offset shadow and presses into it when clicked. */
const control = `inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-[2px] border border-ink text-[15px] font-medium shadow-[3px_3px_0_var(--ink)] transition-[transform,box-shadow,background-color] duration-100 active:translate-x-[3px] active:translate-y-[3px] active:shadow-none ${focusRing}`;

/** Solid ink button: the one primary action in a group. */
export const primaryButton = `${control} bg-signal px-4 text-[#0b1a2e] hover:bg-signal/85`;

/** Outlined button for secondary actions. */
export const secondaryButton = `${control} bg-ground px-4 text-ink hover:bg-road`;

/** A secondary button for something that can't be undone, in the error colour. */
export const dangerButton = `${control} bg-ground px-4 text-[#a93a31] hover:bg-road dark:text-[#f08a6b]`;

/** Square 40px icon button. */
export const iconButton = `${control} w-10 bg-ground text-ink hover:bg-road`;

/** Tracked small caps used for labels and table heads. */
export const labelText = "font-label text-[11px] font-semibold uppercase tracking-[0.14em]";
