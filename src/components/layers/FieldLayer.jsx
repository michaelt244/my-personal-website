export default function FieldLayer() {
  const stripes = Array.from({ length: 12 }, (_, i) => i);

  return (
    <div
      className="absolute z-20"
      style={{ bottom: 0, left: 0, width: '600vw', height: '40%' }}
    >
      <div className="absolute inset-0 flex">
        {stripes.map((i) => (
          <div
            key={i}
            style={{
              flex: 1,
              background: i % 2 === 0 ? '#2d8a3e' : '#27a348',
            }}
          />
        ))}
      </div>

      <svg
        className="absolute inset-0"
        width="600vw"
        height="100%"
        style={{ width: '600vw' }}
        preserveAspectRatio="none"
      >
        <line x1="50vw" y1="0" x2="50vw" y2="100%" stroke="rgba(255,255,255,0.7)" strokeWidth="3"/>
        <circle cx="50vw" cy="50%" r="60" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="3"/>
        <rect x="80vw" y="20%" width="80" height="60%" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2"/>
        <rect x="220vw" y="25%" width="80" height="50%" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2"/>
        <rect x="380vw" y="25%" width="80" height="50%" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2"/>
        <line x1="570vw" y1="0" x2="570vw" y2="100%" stroke="rgba(255,255,255,0.7)" strokeWidth="4"/>
      </svg>
    </div>
  );
}
