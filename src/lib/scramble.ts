/** The symbols a scrambling letter cycles through. */
export const GLYPHS = "!@#$%^&*()_+=<>?/\\|{}[]~";

export const randomGlyph = (random: () => number = Math.random) => GLYPHS[Math.floor(random() * GLYPHS.length)];

/** How many of `length` letters have settled, from the left, at `progress` (0 to 1). */
export const settledCount = (length: number, progress: number) => Math.max(0, Math.min(length, Math.floor(length * progress)));

/** Longer text decodes for longer, within limits, so every length reads at a similar pace. */
export const decodeMs = (length: number) => Math.min(1100, 300 + length * 28);
