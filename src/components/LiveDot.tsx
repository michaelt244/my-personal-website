/**
 * Pulsing signal-teal "live" dot. Decorative by default; pass `label` when the dot
 * carries meaning on its own (it is then exposed as an image).
 */
export function LiveDot({ label }: { label?: string }) {
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true };
  return (
    <span className="relative flex size-2" {...a11y}>
      <span className="absolute inline-flex size-full animate-ping rounded-full bg-signal opacity-60 motion-reduce:animate-none" />
      <span className="relative inline-flex size-2 rounded-full bg-signal" />
    </span>
  );
}
