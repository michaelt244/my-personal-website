import { useEffect, useState } from 'react';

// A fixed layer of soft clouds slowly drifting across the sky. Because it sits
// on top of the sliding scenes and moves on its own timeline, it adds constant
// ambient motion + a parallax feel so the world reads as alive, not a slideshow.
// The whole layer fades out while the indoor scenes (trophy room, locker room)
// are on screen — clouds only belong over the outdoor zones.
const clouds = [
  { top: '10%', w: 160, h: 60, dur: 70, delay: 0, op: 0.5 },
  { top: '18%', w: 110, h: 44, dur: 95, delay: -30, op: 0.4 },
  { top: '26%', w: 200, h: 74, dur: 60, delay: -50, op: 0.55 },
  { top: '14%', w: 130, h: 50, dur: 110, delay: -80, op: 0.35 },
  { top: '30%', w: 90, h: 38, dur: 85, delay: -15, op: 0.45 },
];

export default function Clouds() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const onScroll = () => {
      const vw = (window.scrollY / window.innerWidth) * 100;
      // outdoor = before the trophy room (< ~300vw) or at the goal (> ~505vw)
      setVisible(vw < 295 || vw > 508);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      {clouds.map((c, i) => (
        <div
          key={i}
          className="cloud"
          style={{
            top: c.top,
            width: c.w,
            height: c.h,
            opacity: visible ? c.op : 0,
            transition: 'opacity 0.6s ease',
            animationDuration: `${c.dur}s`,
            animationDelay: `${c.delay}s`,
          }}
        />
      ))}
    </>
  );
}
