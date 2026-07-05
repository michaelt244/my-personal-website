import { useEffect, useRef, useState } from 'react';

// Reveal-on-arrival. The horizontal track slides elements into the viewport, so
// a plain IntersectionObserver against the viewport fires exactly when a zone's
// content scrolls on screen. Returns [ref, shown] plus a ready-made style that
// springs the element up from below with a slight overshoot ("bouncy" pop).
export function useReveal({ delay = 0, y = 26 } = {}) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setShown(true);
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const style = {
    opacity: shown ? 1 : 0,
    transform: shown ? 'none' : `translateY(${y}px) scale(0.92)`,
    transition: `opacity 0.5s ease ${delay}s, transform 0.6s cubic-bezier(0.2, 0.85, 0.3, 1.3) ${delay}s`,
  };

  return [ref, shown, style];
}
