import { useEffect, useRef, useState } from 'react';

// Multi-depth parallax sky. Two bands of clouds — a FAR band (small, slow, high,
// faint) and a NEAR band (big, fast, low, bold) — drift across on their own
// timelines AND shift with the pointer at different rates. That differential
// motion between the bands is what the eye reads as real 3D depth, turning the
// flat sliding scenes into a layered world. The whole layer fades out over the
// indoor scenes (trophy room, locker room) where sky clouds don't belong.
const farClouds = [
  { top: '8%', w: 90, h: 34, dur: 120, delay: 0, op: 0.3 },
  { top: '14%', w: 70, h: 28, dur: 150, delay: -40, op: 0.25 },
  { top: '11%', w: 110, h: 40, dur: 135, delay: -90, op: 0.28 },
];
const nearClouds = [
  { top: '20%', w: 210, h: 78, dur: 55, delay: 0, op: 0.6 },
  { top: '30%', w: 170, h: 64, dur: 68, delay: -25, op: 0.55 },
  { top: '24%', w: 250, h: 92, dur: 48, delay: -55, op: 0.5 },
];

function Band({ clouds, visible, factor, drift, pointer, scrollY, z }) {
  // horizontal shift from scroll (works with no mouse) + pointer offset
  const x = pointer.x * factor - scrollY * drift;
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: z,
        pointerEvents: 'none',
        opacity: visible ? 1 : 0,
        transform: `translate3d(${x}px, ${pointer.y * factor}px, 0)`,
        transition: 'opacity 0.6s ease, transform 0.12s linear',
      }}
    >
      {clouds.map((c, i) => (
        <div
          key={i}
          className="cloud"
          style={{
            top: c.top,
            width: c.w,
            height: c.h,
            opacity: c.op,
            animationDuration: `${c.dur}s`,
            animationDelay: `${c.delay}s`,
          }}
        />
      ))}
    </div>
  );
}

export default function Clouds() {
  const [visible, setVisible] = useState(true);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);
  const raf = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrollY(y);
      const vw = (y / window.innerWidth) * 100;
      // Clouds only over open sky: skip the dark tunnel mouth at the very start
      // (< ~46vw), skip the indoor scenes (trophy/locker, ~300–505vw).
      // outdoor pitch = ~46–295vw, and the goal = > ~508vw.
      setVisible((vw > 46 && vw < 295) || vw > 508);
    };
    const onMove = (e) => {
      // normalize to roughly -1..1 from screen center
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(() => setPointer({ x: nx, y: ny }));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf.current);
    };
  }, []);

  return (
    <>
      {/* far band moves LESS (pointer + scroll), near band moves MORE = depth */}
      <Band
        clouds={farClouds}
        visible={visible}
        factor={-9}
        drift={0.02}
        pointer={pointer}
        scrollY={scrollY}
        z={20}
      />
      <Band
        clouds={nearClouds}
        visible={visible}
        factor={-30}
        drift={0.06}
        pointer={pointer}
        scrollY={scrollY}
        z={30}
      />
    </>
  );
}
