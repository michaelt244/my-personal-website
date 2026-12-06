"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { iso, points, type Vec3 } from "@/lib/iso";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import { figure, HEAD_R, nearness, type Figure, type Part, type Pose } from "./figure";
import { boxPolys, captionAt, storyTime, type Poly, type World as WorldSpec, type WorldBox, type WorldProp } from "./worlds";

/** Boxes become props too, so one painter's sort covers everything in the room. */
const boxProp = (b: WorldBox): WorldProp => ({
  id: b.id,
  depth: b.back ? -100 : b.at[0] + b.size[0] + b.at[1] + b.size[1],
  opacity: b.opacity,
  polys: [...boxPolys(b.at, b.size, b.tone), ...(b.decals ?? [])],
});

function viewBox(world: WorldSpec) {
  const [W, D] = world.size;
  const left = iso([0, D]).x - 28;
  const right = iso([W, 0]).x + 28;
  const bottom = iso([W, D]).y + 28;
  const top = iso([0, 0, 2.4]).y - 64;
  return { x: left, y: top, w: right - left, h: bottom - top };
}

function PolyShape({ p }: { p: Poly }) {
  const common = {
    stroke: p.stroke ?? "var(--edge)",
    strokeWidth: p.width ?? 1,
    strokeDasharray: p.dashed ? "4 4" : undefined,
    opacity: p.opacity,
    vectorEffect: "non-scaling-stroke" as const,
  };
  return p.pts.length === 2 || p.fill === "none" || p.fill === undefined ? (
    <polyline points={points(p.pts)} fill="none" strokeLinecap="round" {...common} />
  ) : (
    <polygon points={points(p.pts)} fill={p.fill} {...common} />
  );
}

export function Prop({ prop }: { prop: WorldProp }) {
  return (
    <g opacity={prop.opacity ?? 1} strokeLinejoin="round">
      {prop.polys.map((p, i) => (
        <PolyShape key={i} p={p} />
      ))}
    </g>
  );
}

/** Stroke widths (px) and fills for each part: an outlined capsule, like the blocks' edges. */
const PART: Record<Part, { w: number; fill: string; shine?: string }> = {
  leg: { w: 5.5, fill: "var(--ink-2)" },
  shoe: { w: 5, fill: "var(--ink)" },
  torso: { w: 11, fill: "var(--block-right)", shine: "var(--block-top)" },
  arm: { w: 4.2, fill: "var(--block-left)" },
  cane: { w: 1.8, fill: "var(--block-top)" },
};
// Paint order within the body: legs under the torso, the torso under the arms.
const BIAS: Record<Part, number> = { leg: -0.4, shoe: -0.39, torso: 0, arm: 0.02, cane: 0.03 };

/** The jointed figure: limbs sorted near-to-far as outlined capsules, then the head. */
export function Person({ f }: { f: Figure }) {
  const mid = (pts: Vec3[]) => nearness(pts[Math.floor(pts.length / 2)]);
  const limbs = [...f.limbs].sort((a, b) => mid(a.pts) + BIAS[a.part] - (mid(b.pts) + BIAS[b.part]));
  const head = iso(f.head);
  const r = HEAD_R * 34;
  const d = (pts: Vec3[]) => pts.map((v, i) => `${i ? "L" : "M"}${iso(v).x} ${iso(v).y}`).join(" ");
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {limbs.map((l, i) => {
        const s = PART[l.part];
        const path = d(l.pts);
        return (
          <g key={i}>
            <path d={path} stroke="var(--edge)" strokeWidth={s.w + 2.2} />
            <path d={path} stroke={s.fill} strokeWidth={s.w} />
            {s.shine && <path d={path} stroke={s.shine} strokeWidth={s.w * 0.35} transform={`translate(${-s.w * 0.22} 0)`} />}
          </g>
        );
      })}
      {f.caneTip && (
        <>
          <path d={d(f.caneTip)} stroke="var(--edge)" strokeWidth={4.4} />
          <path d={d(f.caneTip)} stroke="var(--alert)" strokeWidth={2.4} />
        </>
      )}
      <circle cx={head.x} cy={head.y} r={r} fill="var(--block-top)" stroke="var(--edge)" strokeWidth={1.2} />
      {/* Hair: a cap over the back and top of the head. */}
      <path
        d={`M${head.x - r * 0.98} ${head.y + r * 0.1} A${r} ${r} 0 0 1 ${head.x + r * 0.55} ${head.y - r * 0.83} Q${head.x - r * 0.1} ${head.y - r * 0.35} ${head.x - r * 0.98} ${head.y + r * 0.1}Z`}
        fill="var(--ink)"
      />
      {f.glasses && (
        <>
          <path d={d(f.glasses)} stroke="var(--ink)" strokeWidth={3.2} />
          <circle cx={iso(f.glasses[0]).x} cy={iso(f.glasses[0]).y} r={1.6} fill="var(--signal)" />
        </>
      )}
    </g>
  );
}

/** Screen-space bounds of the figure, for the detector's frame. */
function figureBounds(f: Figure) {
  const ps = [...f.limbs.flatMap((l) => l.pts), f.head].map((v) => iso(v));
  const xs = ps.map((p) => p.x);
  const ys = ps.map((p) => p.y);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}

const PACKET = 0.28;

/**
 * An "in the world" vignette: one rAF clock drives a pure frame(t). It plays
 * only while on screen in a visible tab; under reduced motion it holds the
 * world's still frame and lists every caption instead.
 */
export function World({ world, title, at }: { world: WorldSpec; title: string; /** Hold one moment (stills, tests). */ at?: number }) {
  const vb = useMemo(() => viewBox(world), [world]);
  const reduce = usePrefersReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(0);
  const [onScreen, setOnScreen] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const elapsed = useRef(0);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    const onVis = () => setPageVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const playing = onScreen && pageVisible && !reduce && at === undefined;

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const start = performance.now() - elapsed.current;
    const tick = (now: number) => {
      const loop = world.pace[world.pace.length - 1][0];
      elapsed.current = (now - start) % (loop * 1000);
      setT(storyTime(world, elapsed.current / 1000));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, world]);

  const time = at ?? (reduce ? world.still : t);
  const frame = world.frame(time);
  const caption = captionAt(world, time);
  const pct = (p: { x: number; y: number }) => ({
    left: `${((p.x - vb.x) / vb.w) * 100}%`,
    top: `${((p.y - vb.y) / vb.h) * 100}%`,
  });

  const [W, D] = world.size;
  const personDepth = frame.person.at[0] + frame.person.at[1];
  const sorted = [...(frame.props ?? []), ...frame.boxes.map(boxProp)].sort((a, b) => a.depth - b.depth);
  const behind = sorted.filter((p) => p.depth <= personDepth + 0.6);
  const front = sorted.filter((p) => p.depth > personDepth + 0.6);
  const fig = figure(frame.person as Pose);
  const head = iso([fig.head[0], fig.head[1], 2.2]);
  const box = figureBounds(fig);

  return (
    <div>
      <div ref={wrapRef} className="relative" style={{ aspectRatio: `${vb.w} / ${vb.h}` }}>
        <svg
          viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
          className="absolute inset-0 size-full"
          role="img"
          aria-label={`${title} in the world: ${world.summary}`}
        >
          <polygon points={points([[0, 0], [W, 0], [W, D], [0, D]])} fill="var(--plate)" stroke="var(--line)" />
          {world.ground.map((q, i) =>
            q.pts.length === 2 ? (
              <polyline key={i} points={points(q.pts)} fill="none" stroke={q.stroke} strokeWidth={1} vectorEffect="non-scaling-stroke" />
            ) : (
              <polygon key={i} points={points(q.pts)} fill={q.fill} stroke={q.stroke} strokeWidth={1} vectorEffect="non-scaling-stroke" />
            ),
          )}

          {behind.map((p) => (
            <Prop key={p.id} prop={p} />
          ))}

          <g opacity={frame.fade}>
            {frame.marker && (
              <rect
                x={box.x0 - 9}
                y={box.y0 - 9}
                width={box.x1 - box.x0 + 18}
                height={box.y1 - box.y0 + 16}
                fill="none"
                stroke={frame.marker === "alert" ? "var(--alert)" : "var(--signal-ink)"}
                strokeWidth={1.5}
                strokeDasharray="4 4"
                vectorEffect="non-scaling-stroke"
              />
            )}
            <Person f={fig} />
            {frame.ring &&
              [0, 0.5].map((off) => {
                const k = (frame.ring!.phase + off) % 1;
                const c = iso(frame.ring!.at);
                return (
                  <ellipse
                    key={off}
                    cx={c.x}
                    cy={c.y}
                    rx={10 + k * 34}
                    ry={(10 + k * 34) * 0.58}
                    fill="none"
                    stroke="var(--alert)"
                    strokeWidth={1.5}
                    opacity={1 - k}
                    vectorEffect="non-scaling-stroke"
                  />
                );
              })}
          </g>

          {front.map((p) => (
            <Prop key={p.id} prop={p} />
          ))}

          <g opacity={frame.fade}>
            {frame.packets.map((p, i) => {
              const [x, y, z = 0] = p.at;
              return <Prop key={i} prop={{ id: `p${i}`, depth: 0, polys: boxPolys([x - PACKET / 2, y - PACKET / 2, z], [PACKET, PACKET, PACKET], p.tone) }} />;
            })}
          </g>
        </svg>

        <div aria-hidden className="pointer-events-none absolute inset-0">
          {frame.boxes.map((b) => {
            if (!b.label) return null;
            const [x, y, z = 0] = b.at;
            const [w, d, h] = b.size;
            const text = (
              <>
                <span className="block whitespace-nowrap font-label text-[10px] font-semibold uppercase leading-none tracking-[0.12em] text-ink sm:text-[11px]">
                  {b.label}
                </span>
                {b.sub && (
                  <span className="mt-1 hidden whitespace-nowrap text-[11px] leading-none text-ink-2 sm:block">{b.sub}</span>
                )}
              </>
            );
            if (b.labelAt === "left") {
              return (
                <div
                  key={b.id}
                  className="absolute flex -translate-x-full -translate-y-1/2 flex-row-reverse items-center gap-1.5 text-right"
                  style={{ ...pct(iso([x, y + d, z + h / 2])), marginLeft: -6 }}
                >
                  <span className="block h-px w-3 bg-edge sm:w-4" />
                  <span>{text}</span>
                </div>
              );
            }
            return (
              <div
                key={b.id}
                className="absolute -translate-x-1/2 -translate-y-full text-center"
                style={{ left: pct(iso([x + w / 2, y + d / 2, z + h])).left, top: pct(iso([x, y, z + h])).top }}
              >
                {text}
                <span className="mx-auto mt-1 block h-2.5 w-px bg-edge sm:h-3" />
              </div>
            );
          })}

          {frame.bubble && (
            <div
              className="absolute -translate-x-1/2 -translate-y-full whitespace-nowrap border border-alert bg-plate px-2 py-1 text-[12px] font-semibold text-ink shadow-[0_2px_8px_-2px_var(--shadow)] sm:text-[14px]"
              style={{ ...pct(head), marginTop: -8, opacity: frame.fade }}
            >
              “{frame.bubble}”
            </div>
          )}

          {frame.card && (
            <div
              className="absolute border border-alert bg-plate px-2.5 py-1.5 shadow-[0_2px_8px_-2px_var(--shadow)]"
              style={{ ...pct(iso(frame.card.at)), marginTop: 6, marginLeft: 10, opacity: frame.fade }}
            >
              <span className="block font-label text-[11px] font-semibold uppercase tracking-[0.12em] text-alert">
                {frame.card.title}
              </span>
              <span className="mt-0.5 hidden text-[12px] text-ink-2 sm:block">{frame.card.body}</span>
            </div>
          )}

          {frame.chips && (
            <ol className="absolute left-0 top-1 flex gap-1.5" style={{ opacity: frame.fade }}>
              {frame.chips.map((c) => (
                <li
                  key={c.label}
                  className={`border px-2 py-0.5 font-label text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors sm:text-[11px] ${
                    c.on ? "border-alert bg-plate text-alert" : "border-line text-ink-2"
                  }`}
                >
                  {c.label}
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>

      {reduce ? (
        <ol className="mt-3 max-w-[62ch] list-decimal space-y-1 pl-5 text-[15px] leading-relaxed text-ink-2">
          {world.captions.map((c) => (
            <li key={c.at}>{c.text}</li>
          ))}
        </ol>
      ) : (
        <>
          <div aria-hidden className="mt-3 flex items-start gap-3">
            <span className="mt-[9px] flex shrink-0 gap-1">
              {world.captions.map((c, i) => (
                <span key={c.at} className={`h-[3px] w-4 ${i === caption ? "bg-signal-ink" : "bg-line"}`} />
              ))}
            </span>
            <p className="min-h-[3.2em] max-w-[62ch] text-[15px] leading-relaxed text-ink">{world.captions[caption].text}</p>
          </div>
          <ol className="sr-only">
            {world.captions.map((c) => (
              <li key={c.at}>{c.text}</li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}
