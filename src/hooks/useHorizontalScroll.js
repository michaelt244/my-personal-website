import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function useHorizontalScroll(numSections = 6) {
  const containerRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const track = trackRef.current;
    if (!container || !track) return;

    const totalWidth = track.scrollWidth;
    const viewportWidth = window.innerWidth;
    const travelDistance = totalWidth - viewportWidth;

    const ctx = gsap.context(() => {
      gsap.to(track, {
        x: -travelDistance,
        ease: 'none',
        scrollTrigger: {
          trigger: container,
          start: 'top top',
          end: () => `+=${travelDistance}`,
          scrub: 1,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
    }, container);

    // Keep ScrollTrigger's cached measurements fresh. Stale measurements (after
    // a resize, tab switch, font/image load, or HMR) are what made the scroll
    // feel "stuck" until a manual page refresh.
    ScrollTrigger.refresh();
    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    window.addEventListener('load', onResize);
    // one more refresh after layout settles
    const t = setTimeout(() => ScrollTrigger.refresh(), 400);

    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      window.removeEventListener('load', onResize);
      clearTimeout(t);
      ctx.revert();
    };
  }, [numSections]);

  return { containerRef, trackRef };
}
