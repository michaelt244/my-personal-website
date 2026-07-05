import { useMemo } from 'react';

// Lightweight CSS confetti. Renders a field of falling paper bits over a zone —
// used to celebrate reaching the Goal. Pieces get randomized position, size,
// color, spin and timing once on mount so the fall looks organic, not uniform.
const COLORS = ['#8C1515', '#ffffff', '#F2C14E', '#E08A3C', '#B7472A'];

export default function Confetti({ left = '500vw', width = '100vw', count = 70 }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 5,
        dur: 3 + Math.random() * 3.5,
        color: COLORS[i % COLORS.length],
        w: 6 + Math.random() * 8,
        h: 8 + Math.random() * 8,
      })),
    [count]
  );

  return (
    <div
      style={{
        position: 'absolute',
        left,
        top: 0,
        width,
        height: '100vh',
        zIndex: 48,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={{
            left: `${p.left}%`,
            width: p.w,
            height: p.h,
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.dur}s`,
          }}
        />
      ))}
    </div>
  );
}
