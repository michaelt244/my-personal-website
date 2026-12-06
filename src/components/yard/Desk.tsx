import { iso, points, type Vec3 } from "@/lib/iso";
import { figure } from "./figure";
import { Person, Prop } from "./World";
import { boxPolys, type WorldProp } from "./worlds";

/**
 * A small still from the yard for the intro: Michael at a desk with his laptop,
 * turned toward the visitor to say hi. Drawn in code like every other scene.
 */
const GROUND: Vec3[] = [
  [0, 0, 0],
  [2.3, 0, 0],
  [2.3, 2.3, 0],
  [0, 2.3, 0],
];

const desk: WorldProp = { id: "desk", depth: 0, polys: boxPolys([0.35, 0.3, 0], [1.6, 0.8, 0.72]) };
const laptop: WorldProp = {
  id: "laptop",
  depth: 1,
  polys: [
    ...boxPolys([0.75, 0.55, 0.72], [0.62, 0.42, 0.03]),
    // The open screen stands on the base's far edge, facing the room.
    { pts: [[0.75, 0.55, 0.75], [1.37, 0.55, 0.75], [1.37, 0.55, 1.17], [0.75, 0.55, 1.17]], fill: "var(--block-right)" },
    { pts: [[0.8, 0.56, 0.8], [1.32, 0.56, 0.8], [1.32, 0.56, 1.12], [0.8, 0.56, 1.12]], fill: "var(--signal)", stroke: "none" },
  ],
};
// Lines of "code" on the screen.
const codeLines: [number, number, number][] = [
  [0.85, 1.05, 1.06],
  [0.9, 1.2, 0.99],
  [0.9, 1.12, 0.92],
  [0.85, 1.0, 0.85],
];
const mug: WorldProp = { id: "mug", depth: 2, polys: boxPolys([1.6, 0.6, 0.72], [0.14, 0.14, 0.16], "signal") };

const me = figure({ at: [1.2, 1.6, 0], angle: 0, walk: 0, facing: [0.71, 0.71] });

const corners = [...GROUND, [0, 0, 2.1] as Vec3].map((v) => iso(v));
const pad = 12;
const x0 = Math.min(...corners.map((c) => c.x)) - pad;
const x1 = Math.max(...corners.map((c) => c.x)) + pad;
const y0 = Math.min(...corners.map((c) => c.y)) - pad;
const y1 = Math.max(...corners.map((c) => c.y)) + pad;

export function Desk({ className }: { className?: string }) {
  const head = iso(me.head);
  return (
    <svg viewBox={`${x0} ${y0} ${x1 - x0} ${y1 - y0}`} className={className} aria-hidden>
      <polygon points={points(GROUND)} fill="var(--plate)" stroke="var(--line)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      <Prop prop={desk} />
      <Prop prop={laptop} />
      {codeLines.map(([a, b, z], i) => (
        <polyline
          key={i}
          points={points([[a, 0.565, z], [b, 0.565, z]])}
          stroke="var(--ground)"
          strokeWidth={2}
          strokeLinecap="round"
          className={i === codeLines.length - 1 ? "motion-safe:animate-pulse" : undefined}
        />
      ))}
      <Prop prop={mug} />
      <Person f={me} />
      {/* Speech bubble. */}
      <g transform={`translate(${head.x - 44} ${head.y - 36})`}>
        <path d="M5 0H35a5 5 0 0 1 5 5V17a5 5 0 0 1-5 5H33L36 29 27 22H5a5 5 0 0 1-5-5V5a5 5 0 0 1 5-5Z" fill="var(--ground)" stroke="var(--edge)" strokeWidth={1.2} />
        <text x={20} y={15.5} textAnchor="middle" className="fill-ink font-label text-[11px] font-semibold">
          hi!
        </text>
      </g>
    </svg>
  );
}
