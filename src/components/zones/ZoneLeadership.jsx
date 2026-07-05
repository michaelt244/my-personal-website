import { useReveal } from '../../hooks/useReveal';

// Clubs & leadership — shown across the locker room, one banner per "locker",
// mixing professional fellowships with on-campus school clubs.
// NOTE: rename / add the school clubs below to your real ones.
const banners = [
  { org: 'MLT Fellow', detail: 'Management Leadership for Tomorrow · Jan 2026–Present', color: '#8C1515', offsetX: '418vw' },
  { org: 'ColorStack', detail: 'Member · Santa Clara University Chapter', color: '#2c3e50', offsetX: '446vw' },
  { org: 'ACM @ SCU', detail: 'Association for Computing Machinery · SCU', color: '#1f6f54', offsetX: '474vw' },
];

function ClubBanner({ b, i }) {
  const [ref, , revealStyle] = useReveal();
  return (
    <div
      ref={ref}
      style={{
        position: 'absolute',
        left: b.offsetX,
        bottom: '46%',
        zIndex: 55,
        ...revealStyle,
      }}
    >
      <div
        className="sway-anim"
        style={{
          animationDelay: `${i * 0.5}s`,
          background: b.color,
          color: 'white',
          padding: '10px 20px',
          borderRadius: 8,
          fontWeight: 700,
          fontSize: 14,
          boxShadow: '3px 3px 0 rgba(0,0,0,0.3)',
          maxWidth: 240,
        }}
      >
        {b.org}
        <span style={{ display: 'block', fontSize: 11, fontWeight: 400, marginTop: 3, opacity: 0.85 }}>
          {b.detail}
        </span>
      </div>
    </div>
  );
}

export default function ZoneLeadership() {
  return (
    <>
      {banners.map((b, i) => (
        <ClubBanner key={b.org} b={b} i={i} />
      ))}
    </>
  );
}
