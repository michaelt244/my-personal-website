export function SectionHeading({
  eyebrow,
  title,
  accent,
}: {
  eyebrow: string;
  title: string;
  accent: string;
}) {
  return (
    <div className="mb-10">
      <p className="font-mono text-xs uppercase tracking-widest text-muted">{eyebrow}</p>
      <h2 className="mt-3 font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-5xl">
        {title}{" "}
        <em className="font-serif font-normal italic text-[#047857] dark:text-emerald">{accent}</em>
      </h2>
    </div>
  );
}
