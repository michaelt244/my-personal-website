import { useEffect, useRef, useState } from 'react';
import { stadiumBg, trophyRoom, lockerRoom, goalScene, tunnel } from '../../assets/generated/images';

// Per-zone background panels. Each zone owns a horizontal slice of the track and
// its panels OVERLAP their neighbors, with the edges masked to transparent so
// moving from one zone to the next is a smooth cross-fade instead of a hard cut.
//
// For now each panel is an atmosphere "tint" laid over the shared stadium art so
// the transitions read immediately. This config is the single place to swap in
// real scene art later (tunnel, locker room, trophy room, etc.) — give a panel
// an `image` and it renders that instead of / on top of the stadium.
const panels = [
  { key: 'hero',       start: 0,   end: 120, image: tunnel }, // tunnel walkout onto the pitch
  { key: 'education',  start: 100, end: 220, tint: 'rgba(70,150,220,0.16)' },
  { key: 'experience', start: 200, end: 320, tint: 'rgba(140,21,21,0.16)' },
  { key: 'projects',   start: 290, end: 410, image: trophyRoom }, // trophy room scene
  { key: 'leadership', start: 400, end: 510, image: lockerRoom }, // locker room scene
  { key: 'goal',       start: 500, end: 600, image: goalScene }, // sunset goal finish
];

// mask: fade each panel in/out over a small FIXED width (in vw) at its edges so
// adjacent (overlapping) panels blend through each other. Using a fixed width
// (not a %) keeps the cross-fade short and consistent regardless of how wide the
// panel is — otherwise wide panels (like Projects) ghost over a full screen.
// The very first panel doesn't fade on its left, and the very last (Goal)
// doesn't fade on its right — those are the ends of the world, nothing to blend.
const FADE = '7vw';
const maskFor = (i, count) => {
  const left = i === 0 ? 'black 0' : `transparent 0, black ${FADE}`;
  const right =
    i === count - 1 ? 'black 100%' : `black calc(100% - ${FADE}), transparent 100%`;
  return `linear-gradient(to right, ${left}, ${right})`;
};

export default function BackgroundLayer() {
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const raf = useRef(0);

  // Subtle pointer parallax: the scenes drift slightly WITH the pointer while the
  // clouds drift AGAINST it (see Clouds.jsx), so the layers separate in depth.
  // The wrapper is scaled up a touch so the drift never exposes an edge.
  useEffect(() => {
    const onMove = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(() => setPointer({ x: nx, y: ny }));
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf.current);
    };
  }, []);

  return (
    <div
      className="absolute inset-0 z-0"
      style={{
        width: '600vw',
        height: '100%',
        transform: `translate3d(${pointer.x * 9}px, ${pointer.y * 6}px, 0)`,
        transition: 'transform 0.25s ease-out',
      }}
    >
      {/* Shared stadium panorama, tiled across the whole track */}
      <div
        className="absolute inset-0 z-0"
        style={{
          width: '600vw',
          height: '100%',
          backgroundImage: `url(${stadiumBg})`,
          backgroundRepeat: 'repeat-x',
          backgroundSize: 'auto 100%',
          backgroundPosition: 'left bottom',
        }}
      />

      {/* Cross-fading per-zone atmosphere panels */}
      {panels.map((p, i) => {
        const mask = maskFor(i, panels.length);
        return (
          <div
            key={p.key}
            className="absolute top-0 bottom-0 z-[1]"
            style={{
              left: `${p.start}vw`,
              width: `${p.end - p.start}vw`,
              background: p.image
                ? `url(${p.image}) left center / auto 100% repeat-x`
                : p.tint,
              maskImage: mask,
              WebkitMaskImage: mask,
              pointerEvents: 'none',
            }}
          />
        );
      })}
    </div>
  );
}
