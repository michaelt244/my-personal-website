"use client";

import { motion, type Variants } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { along, boxFaces, iso, pathData, pathLength, points } from "@/lib/iso";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import type { BlockSpec, FlowSpec, Scene, Tone } from "./scenes";

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

const rise: Variants = {
  hidden: { opacity: 0, y: 14 },
  shown: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: EASE_OUT, delay: 0.04 + i * 0.05 },
  }),
};

const settle: Variants = {
  hidden: { opacity: 0 },
  shown: (delay: number) => ({ opacity: 1, transition: { duration: 0.4, delay } }),
};

const faceFill: Record<Tone, [top: string, left: string, right: string]> = {
  plain: ["var(--block-top)", "var(--block-left)", "var(--block-right)"],
  signal: ["var(--signal)", "var(--signal-left)", "var(--signal-right)"],
  alert: ["var(--alert)", "var(--alert-left)", "var(--alert-right)"],
};

const packetFill: Record<FlowSpec["tone"], string> = {
  signal: "var(--signal)",
  ink: "var(--packet-ink)",
  alert: "var(--alert)",
};

const PACKET = boxFaces(-0.19, -0.19, 0, 0.38, 0.38, 0.3);

/** Front-most corner depth, so blocks paint back to front. */
const depth = (b: BlockSpec) => b.at[0] + b.size[0] + b.at[1] + b.size[1];

function viewBox(scene: Scene) {
  const [W, D] = scene.size;
  const left = iso([0, D]).x - 24;
  const right = iso([W, 0]).x + 24;
  const bottom = iso([W, D]).y + 24;
  // Leave room for labels standing on the back corner of each block.
  const tops = scene.blocks
    .filter((b) => b.label && (b.labelAt ?? "top") === "top")
    .map((b) => iso([b.at[0], b.at[1], b.size[2]]).y - 46);
  const top = Math.min(iso([0, 0]).y - 12, ...tops);
  return { x: left, y: top, w: right - left, h: bottom - top };
}

/**
 * An isometric "yard": blocks are services, roads are connections, and the
 * small boxes travelling the roads are requests. Traffic runs on one rAF loop
 * while the yard is on screen, and holds still (as a captioned diagram) for
 * reduced-motion visitors.
 */
export function Yard({ scene, title }: { scene: Scene; title: string }) {
  const vb = useMemo(() => viewBox(scene), [scene]);
  const blocks = useMemo(() => [...scene.blocks].sort((a, b) => depth(a) - depth(b)), [scene]);
  const packets = useMemo(
    () =>
      scene.flows.flatMap((flow) => {
        const period = pathLength(flow.path) / flow.speed;
        return Array.from({ length: flow.count }, (_, k) => ({ flow, period, phase: k / flow.count }));
      }),
    [scene],
  );

  const wrapRef = useRef<HTMLDivElement>(null);
  const packetRefs = useRef<(SVGGElement | null)[]>([]);
  const elapsed = useRef(0);
  const reduce = usePrefersReducedMotion();
  const [onScreen, setOnScreen] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);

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

  const playing = onScreen && pageVisible && !reduce;

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const start = performance.now() - elapsed.current;
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      elapsed.current = now - start;
      packets.forEach((p, i) => {
        const pos = iso(along(p.flow.path, p.phase + t / p.period));
        packetRefs.current[i]?.setAttribute("transform", `translate(${pos.x} ${pos.y})`);
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, packets]);

  const [W, D] = scene.size;
  const lattice: { x: number; y: number }[] = [];
  for (let i = 0; i <= W; i++) for (let j = 0; j <= D; j++) lattice.push(iso([i, j]));

  const pct = (p: { x: number; y: number }) => ({
    left: `${((p.x - vb.x) / vb.w) * 100}%`,
    top: `${((p.y - vb.y) / vb.h) * 100}%`,
  });

  return (
    <div ref={wrapRef} className="relative w-full">
      <svg
        viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
        className="block h-auto w-full overflow-visible"
        role="img"
        aria-label={`${title}: ${scene.summary}`}
      >
        <defs>
          <filter id="yard-shadow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </defs>

        <polygon
          points={points([[0, 0], [W, 0], [W, D], [0, D]])}
          fill="var(--plate)"
          stroke="var(--line)"
          strokeWidth={1}
          vectorEffect="non-scaling-stroke"
        />
        <g fill="var(--dot)">
          {lattice.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={1.4} />
          ))}
        </g>

        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {scene.roads.map((r, i) => (
            <path key={`r${i}`} d={pathData(r)} stroke="var(--road)" strokeWidth={14} />
          ))}
          {scene.roads.map((r, i) => (
            <path
              key={`c${i}`}
              d={pathData(r)}
              stroke="var(--road-mark)"
              strokeWidth={1}
              strokeDasharray="5 7"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </g>

        <motion.g variants={settle} custom={0.35}>
          {packets.map((p, i) => {
            const pos = iso(along(p.flow.path, p.phase));
            const fill = packetFill[p.flow.tone];
            return (
              <g
                key={i}
                ref={(el) => {
                  packetRefs.current[i] = el;
                }}
                transform={`translate(${pos.x} ${pos.y})`}
              >
                <polygon points={PACKET.left} fill={fill} />
                <polygon points={PACKET.left} fill="#000" opacity={0.18} />
                <polygon points={PACKET.right} fill={fill} />
                <polygon points={PACKET.right} fill="#000" opacity={0.34} />
                <polygon points={PACKET.top} fill={fill} />
              </g>
            );
          })}
        </motion.g>

        {blocks.map((b, i) => {
          const [x, y] = b.at;
          const [w, d, h] = b.size;
          const f = boxFaces(x, y, 0, w, d, h);
          const [top, left, right] = faceFill[b.tone ?? "plain"];
          return (
            <motion.g key={b.id} variants={rise} custom={i}>
              <polygon
                points={points([[x + 0.25, y + 0.25], [x + w + 0.25, y + 0.25], [x + w + 0.25, y + d + 0.25], [x + 0.25, y + d + 0.25]])}
                fill="var(--shadow)"
                filter="url(#yard-shadow)"
              />
              <g stroke="var(--edge)" strokeWidth={1} strokeLinejoin="round" vectorEffect="non-scaling-stroke">
                <polygon points={f.left} fill={left} vectorEffect="non-scaling-stroke" />
                <polygon points={f.right} fill={right} vectorEffect="non-scaling-stroke" />
                <polygon points={f.top} fill={top} vectorEffect="non-scaling-stroke" />
              </g>
            </motion.g>
          );
        })}
      </svg>

      {/* Labels are HTML so they stay readable at every scale. */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {blocks.map((b, i) => {
          if (!b.label) return null;
          const [x, y] = b.at;
          const [w, d, h] = b.size;
          const side = b.labelAt ?? "top";
          const text = (
            <>
              <span className="block whitespace-nowrap font-label text-[10px] font-semibold uppercase leading-none tracking-[0.12em] text-ink sm:text-[11px]">
                {b.label}
              </span>
              {b.sub && (
                <span className="mt-1 hidden whitespace-nowrap text-[11px] leading-none text-ink-2 sm:block">
                  {b.sub}
                </span>
              )}
            </>
          );
          if (side === "top") {
            return (
              <motion.div
                key={b.id}
                variants={settle}
                custom={0.2 + i * 0.05}
                className="absolute -translate-x-1/2 -translate-y-full text-center"
                style={{
                  // Centred over the block, standing on its top face's back corner.
                  left: pct(iso([x + w / 2, y + d / 2, h])).left,
                  top: pct(iso([x, y, h])).top,
                }}
              >
                {text}
                <span className="mx-auto mt-1 block h-2.5 w-px bg-edge sm:h-3" />
              </motion.div>
            );
          }
          // Beside the block, level with the middle of its outer edge.
          const anchor = side === "right" ? iso([x + w, y, h / 2]) : iso([x, y + d, h / 2]);
          return (
            <motion.div
              key={b.id}
              variants={settle}
              custom={0.2 + i * 0.05}
              className={`absolute flex -translate-y-1/2 items-center gap-1.5 ${
                side === "right" ? "" : "-translate-x-full flex-row-reverse text-right"
              }`}
              style={{ ...pct(anchor), marginLeft: side === "right" ? 6 : -6 }}
            >
              <span className="block h-px w-3 bg-edge sm:w-4" />
              <span>{text}</span>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
