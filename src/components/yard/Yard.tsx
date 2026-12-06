"use client";

import { animate, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { along, boxFaces, iso, pathData, pathLength, points } from "@/lib/iso";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import { stepRoads, type BlockSpec, type FlowSpec, type Scene, type Tone } from "./scenes";

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
const RISE_MIN = 0.02;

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
  const left = iso([0, D]).x - 28;
  const right = iso([W, 0]).x + 28;
  const bottom = iso([W, D]).y + 28;
  // Leave room for standing labels and step callouts above the tallest back blocks.
  const tops = scene.blocks.map((b) => iso([b.at[0], b.at[1], b.size[2]]).y - 80);
  const top = Math.min(iso([0, 0]).y - 16, ...tops);
  return { x: left, y: top, w: right - left, h: bottom - top };
}

/**
 * An isometric "yard": blocks are services, roads are connections, and the
 * small boxes travelling the roads are requests. Traffic runs on one rAF loop
 * while the yard is on screen, and pauses (showing a still diagram) for
 * reduced-motion visitors.
 */
export function Yard({
  scene,
  title,
  activeStep = null,
  animateRise = false,
  onBlockClick,
}: {
  scene: Scene;
  title: string;
  activeStep?: number | null;
  animateRise?: boolean;
  /**
   * Pointer shortcut: clicking a block opens the walkthrough at that block's step.
   * Keyboard users reach the same steps through the step buttons, so the SVG stays an image.
   */
  onBlockClick?: (blockId: string) => void;
}) {
  const vb = useMemo(() => viewBox(scene), [scene]);
  const blocks = useMemo(() => [...scene.blocks].sort((a, b) => depth(a) - depth(b)), [scene]);
  const step = activeStep !== null ? (scene.steps[activeStep] ?? null) : null;
  const focusSet = useMemo(() => new Set(step?.focus ?? []), [step]);
  const clickable = useMemo(() => new Set(onBlockClick ? scene.steps.flatMap((st) => st.focus) : []), [scene, onBlockClick]);

  const activeFlows: FlowSpec[] = useMemo(() => {
    if (!step) return scene.flows;
    const lit = stepRoads(step).filter((i) => scene.roads[i]);
    return lit.map((i) => ({
      path: scene.roads[i],
      count: lit.length > 2 ? 1 : 3,
      speed: 1.6,
      tone: step.tone ?? "signal",
    }));
  }, [scene, step]);

  const packets = useMemo(
    () =>
      activeFlows.flatMap((flow) => {
        const period = pathLength(flow.path) / flow.speed;
        return Array.from({ length: flow.count }, (_, k) => ({ flow, period, phase: k / flow.count }));
      }),
    [activeFlows],
  );

  const wrapRef = useRef<HTMLDivElement>(null);
  const packetRefs = useRef<(SVGGElement | null)[]>([]);
  const leftRefs = useRef<(SVGPolygonElement | null)[]>([]);
  const rightRefs = useRef<(SVGPolygonElement | null)[]>([]);
  const topRefs = useRef<(SVGPolygonElement | null)[]>([]);
  const shadowRefs = useRef<(SVGPolygonElement | null)[]>([]);
  const elapsed = useRef(0);
  const reduce = usePrefersReducedMotion();
  const [onScreen, setOnScreen] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const [riseFinished, setRiseFinished] = useState(false);
  const riseReady = !animateRise || reduce || riseFinished;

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

  // Signature move: when switching projects, blocks rise from ground level before traffic enters.
  useEffect(() => {
    if (!animateRise || reduce) return;

    const controls = blocks.map((b, i) => {
      const [x, y] = b.at;
      const [w, d, h] = b.size;
      return animate(RISE_MIN, 1, {
        duration: 0.42,
        delay: 0.02 + i * 0.045,
        ease: EASE_OUT,
        onUpdate(progress) {
          const faces = boxFaces(x, y, 0, w, d, h * progress);
          leftRefs.current[i]?.setAttribute("points", faces.left);
          rightRefs.current[i]?.setAttribute("points", faces.right);
          topRefs.current[i]?.setAttribute("points", faces.top);
          shadowRefs.current[i]?.setAttribute("opacity", String(progress));
        },
      });
    });

    const trafficDelayMs = Math.round((0.02 + blocks.length * 0.045 + 0.25) * 1000);
    const readyTimer = window.setTimeout(() => setRiseFinished(true), trafficDelayMs);

    return () => {
      controls.forEach((c) => c.stop());
      window.clearTimeout(readyTimer);
    };
  }, [animateRise, blocks, reduce]);

  const playing = onScreen && pageVisible && !reduce && riseReady;

  useEffect(() => {
    if (!playing || packets.length === 0) return;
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

  const initialHeightFactor = animateRise && !reduce ? RISE_MIN : 1;

  return (
    <div ref={wrapRef} className="relative w-full [container-type:inline-size]">
      <svg
        viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
        className="block h-auto w-full overflow-visible"
        role="img"
        aria-label={step ? `${title}, step ${(activeStep ?? 0) + 1}: ${step.title}` : `${title}: ${scene.summary}`}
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

        {scene.zones?.map((z) => {
          const [x, y] = z.at;
          const [w, d] = z.size;
          const lit = Boolean(step && step.focus.includes(z.id));
          return (
            <polygon
              key={z.id}
              points={points([[x, y], [x + w, y], [x + w, y + d], [x, y + d]])}
              fill={lit ? "var(--signal)" : "var(--road)"}
              fillOpacity={lit ? 0.16 : 0.55}
              stroke={lit ? "var(--signal-ink)" : "var(--road-mark)"}
              strokeWidth={1}
              strokeDasharray="6 5"
              vectorEffect="non-scaling-stroke"
            />
          );
        })}

        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {scene.roads.map((r, i) => {
            const roadActive = Boolean(step && stepRoads(step).includes(i));
            const roadDimmed = Boolean(step && !roadActive);
            return (
              <g key={`road-${i}`} data-road={i} opacity={roadDimmed ? 0.4 : 1}>
                <path d={pathData(r)} stroke="var(--road)" strokeWidth={14} />
                <path
                  d={pathData(r)}
                  stroke={roadActive ? (step?.tone === "alert" ? "var(--alert)" : "var(--signal-ink)") : "var(--road-mark)"}
                  strokeWidth={roadActive ? 1.5 : 1}
                  strokeDasharray="5 7"
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            );
          })}
        </g>

        {!(step && reduce) && (
          <motion.g
            initial={false}
            animate={{ opacity: riseReady ? 1 : 0 }}
            transition={{ duration: 0.25 }}
          >
            {packets.map((p, i) => {
              const pos = iso(along(p.flow.path, p.phase));
              const fill = packetFill[p.flow.tone];
              return (
                <g
                  key={`${activeStep ?? "overview"}-${i}`}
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
        )}

        {blocks.map((b, i) => {
          const [x, y] = b.at;
          const [w, d, h] = b.size;
          const f = boxFaces(x, y, 0, w, d, h * initialHeightFactor);
          const isFocused = step ? focusSet.has(b.id) : false;
          const effectiveTone: Tone = step
            ? isFocused
              ? (step.tone ?? "signal")
              : (b.tone ?? "plain")
            : (b.tone ?? "plain");
          const [top, left, right] = faceFill[effectiveTone];
          const blockOpacity = step && !isFocused ? 0.4 : 1;

          return (
            <g
              key={b.id}
              data-block={b.id}
              opacity={blockOpacity}
              onClick={clickable.has(b.id) ? () => onBlockClick?.(b.id) : undefined}
              className={clickable.has(b.id) ? "cursor-pointer transition-opacity hover:opacity-80" : undefined}
            >
              {clickable.has(b.id) && <title>{`${b.label}: show this step`}</title>}
              <polygon
                ref={(el) => {
                  shadowRefs.current[i] = el;
                }}
                opacity={initialHeightFactor < 1 ? 0 : 1}
                points={points([[x + 0.25, y + 0.25], [x + w + 0.25, y + 0.25], [x + w + 0.25, y + d + 0.25], [x + 0.25, y + d + 0.25]])}
                fill="var(--shadow)"
                filter="url(#yard-shadow)"
                pointerEvents="none"
              />
              <g stroke="var(--edge)" strokeWidth={1} strokeLinejoin="round" vectorEffect="non-scaling-stroke">
                <polygon
                  ref={(el) => {
                    leftRefs.current[i] = el;
                  }}
                  points={f.left}
                  fill={left}
                  vectorEffect="non-scaling-stroke"
                />
                <polygon
                  ref={(el) => {
                    rightRefs.current[i] = el;
                  }}
                  points={f.right}
                  fill={right}
                  vectorEffect="non-scaling-stroke"
                />
                <polygon
                  ref={(el) => {
                    topRefs.current[i] = el;
                  }}
                  points={f.top}
                  fill={top}
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            </g>
          );
        })}
        {blocks.map((b) => {
          if (!b.labelOut) return null;
          const [x, y] = b.at;
          const [w, d, h] = b.size;
          const from = iso([x + w, y + d / 2, h * 0.6]);
          const to = iso([b.labelOut[0], b.labelOut[1], h * 0.6]);
          const dim = step && !focusSet.has(b.id);
          return (
            <line
              key={`lead-${b.id}`}
              x1={from.x}
              y1={from.y}
              x2={to.x}
              y2={to.y}
              stroke="var(--edge)"
              strokeWidth={1}
              opacity={dim ? 0.3 : 0.7}
              vectorEffect="non-scaling-stroke"
              pointerEvents="none"
            />
          );
        })}
      </svg>

      {/* Labels are HTML so they stay readable at every scale. */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {scene.zones?.map((z) => {
          const [x, y] = z.at;
          const [w, d] = z.size;
          const front = z.labelAt === "front";
          // Outside the pad (left of its left corner, or under its front corner), so it never sits on a block.
          return (
            <div
              key={z.id}
              data-label="zone"
              data-for={z.id}
              className={`absolute [text-shadow:0_0_3px_var(--plate),0_0_3px_var(--plate)] ${
                front ? "-translate-x-1/2 pt-1.5 text-center" : "-translate-x-full -translate-y-1/2 pr-2 text-right"
              }`}
              style={{ ...pct(iso(front ? [x + w, y + d] : [x, y + d])), opacity: step && !step.focus.includes(z.id) ? 0.5 : 1 }}
            >
              <span className="block whitespace-nowrap font-label text-[clamp(8.5px,1.9cqw,12px)] font-semibold uppercase leading-none tracking-[0.12em] text-signal-ink">
                {z.label}
              </span>
              {z.sub && <span className="mt-1 hidden whitespace-nowrap text-[12px] leading-none text-ink-2 sm:block">{z.sub}</span>}
            </div>
          );
        })}
        {blocks.map((b, i) => {
          if (!b.label) return null;
          const [x, y] = b.at;
          const [w, d, h] = b.size;
          const side = b.labelAt ?? "top";
          const isFocused = step ? focusSet.has(b.id) : true;
          const labelOpacity = step && !isFocused ? 0.4 : 1;

          const text = (
            <>
              <span className="block whitespace-nowrap font-label text-[clamp(8.5px,1.95cqw,12.5px)] font-semibold uppercase leading-none tracking-[0.1em] text-ink">
                {b.label}
              </span>
              {b.sub && (
                <span className="mt-1 hidden whitespace-nowrap text-[12px] leading-none text-ink-2 sm:block sm:text-[13px]">
                  {b.sub}
                </span>
              )}
            </>
          );

          if (b.labelOut) {
            return (
              <motion.div
                key={b.id}
                data-label="block"
                data-for={b.id}
                initial={false}
                animate={{ opacity: riseReady ? labelOpacity : 0 }}
                transition={{ duration: 0.25 }}
                className="absolute flex -translate-y-1/2 items-baseline gap-2 whitespace-nowrap pl-1.5 [text-shadow:0_0_3px_var(--plate),0_0_3px_var(--plate),0_0_6px_var(--plate)]"
                style={pct(iso([b.labelOut[0], b.labelOut[1], h * 0.6]))}
              >
                <span className="font-label text-[clamp(8.5px,1.95cqw,12.5px)] font-semibold uppercase leading-none tracking-[0.1em] text-ink">
                  {b.label}
                </span>
                {b.sub && <span className="hidden text-[12px] leading-none text-ink-2 sm:inline sm:text-[13px]">{b.sub}</span>}
              </motion.div>
            );
          }

          if (side === "top") {
            return (
              <motion.div
                key={b.id}
                initial={false}
                animate={{ opacity: riseReady ? labelOpacity : 0 }}
                transition={{ duration: 0.25, delay: animateRise && !reduce ? i * 0.02 : 0 }}
                data-label="block"
                data-for={b.id}
                className="absolute -translate-x-1/2 -translate-y-full text-center [text-shadow:0_0_3px_var(--plate),0_0_3px_var(--plate),0_0_6px_var(--plate)]"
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
              initial={false}
              animate={{ opacity: riseReady ? labelOpacity : 0 }}
              transition={{ duration: 0.25, delay: animateRise && !reduce ? i * 0.02 : 0 }}
              data-label="block"
              data-for={b.id}
              className={`absolute flex -translate-y-1/2 items-center gap-1.5 [text-shadow:0_0_3px_var(--plate),0_0_3px_var(--plate),0_0_6px_var(--plate)] ${
                side === "right" ? "" : "-translate-x-full flex-row-reverse text-right"
              }`}
              style={{ ...pct(anchor), marginLeft: side === "right" ? 6 : -6 }}
            >
              <span className="block h-px w-3 bg-edge sm:w-4" />
              <span>{text}</span>
            </motion.div>
          );
        })}

        {step && (
          <div
            className={`absolute bottom-1 left-0 inline-flex items-center gap-2 border px-2.5 sm:bottom-auto sm:top-1 py-1 font-label text-[11px] font-semibold uppercase tracking-[0.12em] shadow-[0_2px_8px_-2px_var(--shadow)] ${
              step.tone === "alert"
                ? "border-alert bg-plate text-alert"
                : "border-signal-ink bg-plate text-signal-ink"
            }`}
          >
            <span
              className={`size-2 ${step.tone === "alert" ? "bg-alert" : "bg-signal"}`}
              aria-hidden
            />
            {step.callout}
          </div>
        )}
      </div>
    </div>
  );
}
