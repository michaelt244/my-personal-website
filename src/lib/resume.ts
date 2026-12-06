/**
 * Whether public/resume.pdf exists, decided at build time in next.config.ts, so the
 * Resume buttons never point at a missing file. Add the PDF and restart to show them.
 */
export const HAS_RESUME = process.env.NEXT_PUBLIC_HAS_RESUME === "1";
