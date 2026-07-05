import { useEffect, useState } from 'react';

// Fixed top navigation. Because the scene converts vertical scroll into
// horizontal movement, jumping to a zone = scrolling the window to the matching
// Y offset. During the pinned range, scrollY (px) ≈ the track's horizontal
// offset (px), so target scrollY = (zone left in vw)/100 * innerWidth.
const zones = [
  { label: 'Kickoff', vw: 0 },
  { label: 'Education', vw: 100 },
  { label: 'Experience', vw: 200 },
  { label: 'Projects', vw: 300 },
  { label: 'Leadership', vw: 410 },
  { label: 'Goal', vw: 510 },
];

// Custom eased scroll so zone-to-zone movement glides slowly and smoothly
// (like walking across the pitch) instead of the browser's fast native snap.
// Duration scales with distance and is clamped so short and long hops both feel
// deliberate. Cancels any in-flight glide so rapid arrow presses stay responsive.
let glideRAF = null;

function scrollToZone(vw) {
  const raw = (vw / 100) * window.innerWidth;
  // clamp to the actual scrollable range so we never glide "past the end" and
  // appear stuck at a position the page can't hold
  const maxScroll = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight
  );
  const target = Math.max(0, Math.min(raw, maxScroll));
  const start = window.scrollY;
  const dist = target - start;
  if (Math.abs(dist) < 2) return;

  if (glideRAF) cancelAnimationFrame(glideRAF);

  const perPx = 0.55; // ms per pixel of travel — higher = slower
  const duration = Math.min(2200, Math.max(700, Math.abs(dist) * perPx));
  const startTime = performance.now();
  // easeInOutCubic
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  const step = (now) => {
    const t = Math.min(1, (now - startTime) / duration);
    window.scrollTo(0, start + dist * ease(t));
    if (t < 1) glideRAF = requestAnimationFrame(step);
    else glideRAF = null;
  };
  glideRAF = requestAnimationFrame(step);
}

export default function NavBar() {
  const [active, setActive] = useState(0);

  // Keep `active` in sync with scroll position, and drive left/right (and
  // up/down) arrow keys to hop between zones with a smooth transition.
  useEffect(() => {
    const zoneTop = (z) => (z.vw / 100) * window.innerWidth;

    const currentIndex = () => {
      const y = window.scrollY;
      let idx = 0;
      // pick the last zone whose top we've scrolled past (+ small bias)
      for (let i = 0; i < zones.length; i++) {
        if (y >= zoneTop(zones[i]) - window.innerHeight * 0.35) idx = i;
      }
      return idx;
    };

    const onScroll = () => setActive(currentIndex());

    const onKey = (e) => {
      const i = currentIndex();
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown') {
        if (i < zones.length - 1) {
          e.preventDefault();
          scrollToZone(zones[i + 1].vw);
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') {
        if (i > 0) {
          e.preventDefault();
          scrollToZone(zones[i - 1].vw);
        }
      } else if (e.key === 'Home') {
        e.preventDefault();
        scrollToZone(zones[0].vw);
      } else if (e.key === 'End') {
        e.preventDefault();
        scrollToZone(zones[zones.length - 1].vw);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('keydown', onKey);
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  return (
    <nav
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        flexWrap: 'wrap',
        padding: '10px 12px',
        background: 'rgba(255,255,255,0.82)',
        backdropFilter: 'blur(6px)',
        borderBottom: '2px solid #8C1515',
      }}
    >
      <span
        className="scene-title"
        style={{ fontSize: 16, marginRight: 10, alignSelf: 'center' }}
      >
        MT
      </span>
      {zones.map((z, i) => {
        const isActive = i === active;
        return (
          <button
            key={z.label}
            onClick={() => scrollToZone(z.vw)}
            className="nav-pill"
            style={{
              color: isActive ? 'white' : '#8C1515',
              background: isActive ? '#8C1515' : 'transparent',
              transform: isActive ? 'scale(1.06)' : 'scale(1)',
            }}
          >
            {z.label}
          </button>
        );
      })}
      <span
        style={{
          fontFamily: 'Inter, sans-serif',
          fontSize: 11,
          color: '#8C1515',
          opacity: 0.6,
          marginLeft: 6,
          alignSelf: 'center',
        }}
      >
        ← → to move
      </span>
    </nav>
  );
}
