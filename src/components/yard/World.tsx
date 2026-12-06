"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { boxFaces, iso, points, type Vec3 } from "@/lib/iso";
import { usePrefersReducedMotion } from "@/lib/usePrefersReducedMotion";
import { captionAt, type World as WorldSpec, type WorldBox, type WorldTone } from "./worlds";

const FILL: Record<WorldTone, [top: string, left: string, right: string]> = {
  plain: ["var(--block-top)", "var(--block-left)", "var(--block-right)"],
  signal: ["var(--signal)", "var(--signal-left)", "var(--signal-right)"],
  alert: ["var(--alert)", "var(--alert-left)", "var(--alert-right)"],
};

const depth = (b: WorldBox) => (b.back ? -100 : b.at[0] + b.size[0] + b.at[1] + b.size[1]);

function viewBox(world: WorldSpec) {
  const [W, D] = world.size;
  const left = iso([0, D]).x - 28;
  const right = iso([W, 0]).x + 28;
  const bottom = iso([W, D]).y + 28;
  const top = iso([0, 0, 2.4]).y - 64;
  return { x: left, y: top, w: right - left, h: bottom - top };
}

function Box({ b }: { b: WorldBox }) {
  const [x, y, z = 0] = b.at;
  const [w, d, h] = b.size;
  const f = boxFaces(x, y, z, w, d, h);
  const [top, left, right] = FILL[b.tone ?? "plain"];
  return (
    <g opacity={b.opacity ?? 1} stroke="var(--edge)" strokeWidth={1} strokeLinejoin="round" vectorEffect="non-scaling-stroke">
      <polygon points={f.left} fill={left} />
      <polygon points={f.right} fill={right} />
      <polygon points={f.top} fill={top} />
    </g>
  );
}

/**
 * A sign-style pictogram, drawn upright in screen space at its feet. `angle`
 * tips it over (120° lies it along the floor's x axis); `walk` swings the legs.
 */
function Person({ at, angle, walk, cane }: { at: Vec3; angle: number; walk: number; cane?: boolean }) {
  const p = iso(at);
  const swing = Math.sin(walk) * 4;
  return (
    <g transform={`translate(${p.x} ${p.y}) rotate(${angle}) scale(1.45)`} stroke="var(--ink)" strokeLinecap="round" fill="none">
      <line x1={0} y1={-15} x2={swing} y2={0} strokeWidth={4} />
      <line x1={0} y1={-15} x2={-swing} y2={0} strokeWidth={4} />
      <line x1={0} y1={-15} x2={0} y2={-29} strokeWidth={5} />
      <line x1={0} y1={-27} x2={6} y2={-17} strokeWidth={3.5} />
      <line x1={0} y1={-27} x2={-5} y2={-18 - swing / 2} strokeWidth={3.5} />
      <circle cx={0} cy={-35} r={4.6} fill="var(--ink)" stroke="none" />
      {cane && (
        <>
          <line x1={6} y1={-17} x2={15} y2={0} strokeWidth={1.6} />
          <line x1={13.4} y1={-3} x2={15} y2={0} strokeWidth={2.4} stroke="var(--alert)" />
        </>
      )}
    </g>
  );
}

const PACKET = 0.28;

/**
 * An "in the world" vignette: one rAF clock drives a pure frame(t). It plays
 * only while on screen in a visible tab; under reduced motion it holds the
 * world's still frame and lists every caption instead.
 */
export function World({ world, title }: { world: WorldSpec; title: string }) {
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

  const playing = onScreen && pageVisible && !reduce;

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const start = performance.now() - elapsed.current;
    const tick = (now: number) => {
      elapsed.current = (now - start) % (world.length * 1000);
      setT(elapsed.current / 1000);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, world]);

  const time = reduce ? world.still : t;
  const frame = world.frame(time);
  const caption = captionAt(world, time);
  const pct = (p: { x: number; y: number }) => ({
    left: `${((p.x - vb.x) / vb.w) * 100}%`,
    top: `${((p.y - vb.y) / vb.h) * 100}%`,
  });

  const [W, D] = world.size;
  const personDepth = frame.person.at[0] + frame.person.at[1];
  const sorted = [...frame.boxes].sort((a, b) => depth(a) - depth(b));
  const behind = sorted.filter((b) => depth(b) <= personDepth + 0.6);
  const front = sorted.filter((b) => depth(b) > personDepth + 0.6);
  const head = iso([frame.person.at[0], frame.person.at[1], 2.2]);
  const feet = iso(frame.person.at);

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
              <polygon key={i} points={points(q.pts)} fill={q.fill} />
            ),
          )}

          {behind.map((b) => (
            <Box key={b.id} b={b} />
          ))}

          <g opacity={frame.fade}>
            {frame.marker && (
              <rect
                {...(frame.person.angle > 60
                  ? { x: feet.x - 12, y: feet.y - 22, width: 84, height: 66 }
                  : { x: feet.x - 30, y: feet.y - 72, width: 60, height: 82 })}
                fill="none"
                stroke={frame.marker === "alert" ? "var(--alert)" : "var(--signal-ink)"}
                strokeWidth={1.5}
                strokeDasharray="4 4"
                vectorEffect="non-scaling-stroke"
              />
            )}
            <Person {...frame.person} />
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

          {front.map((b) => (
            <Box key={b.id} b={b} />
          ))}

          <g opacity={frame.fade}>
            {frame.packets.map((p, i) => {
              const [x, y, z = 0] = p.at;
              return <Box key={i} b={{ id: `p${i}`, at: [x - PACKET / 2, y - PACKET / 2, z], size: [PACKET, PACKET, PACKET], tone: p.tone }} />;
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
