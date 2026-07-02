const banners = [
  { org: 'MLT Fellow', detail: 'Management Leadership for Tomorrow · Jan 2026–Present', color: '#8C1515' },
  { org: 'ColorStack', detail: 'Member · Santa Clara University Chapter', color: '#2c3e50' },
];

export default function ZoneLeadership() {
  return (
    <div style={{ position: 'absolute', left: '498vw', bottom: '45%', zIndex: 55, display: 'flex', flexDirection: 'column', gap: 16 }}>
      {banners.map((b) => (
        <div
          key={b.org}
          style={{
            background: b.color,
            color: 'white',
            padding: '10px 20px',
            borderRadius: 8,
            fontWeight: 700,
            fontSize: 14,
            boxShadow: '3px 3px 0 rgba(0,0,0,0.3)',
          }}
        >
          {b.org}
          <span style={{ display: 'block', fontSize: 11, fontWeight: 400, marginTop: 3, opacity: 0.85 }}>
            {b.detail}
          </span>
        </div>
      ))}
    </div>
  );
}
