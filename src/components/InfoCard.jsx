export default function InfoCard({ title, subtitle, dates, bullets = [], visible }) {
  if (!visible) return null;
  return (
    <div className="info-card" style={{ minWidth: 220, maxWidth: 280 }}>
      <p className="scene-title" style={{ fontSize: 16 }}>{title}</p>
      {subtitle && <p style={{ fontSize: 13, color: '#555', marginTop: 2 }}>{subtitle}</p>}
      {dates && <p style={{ fontSize: 11, color: '#888', marginTop: 2 }}>{dates}</p>}
      {bullets.length > 0 && (
        <ul style={{ marginTop: 8, paddingLeft: 16, fontSize: 12 }}>
          {bullets.map((b, i) => <li key={i} style={{ marginBottom: 4 }}>{b}</li>)}
        </ul>
      )}
    </div>
  );
}
