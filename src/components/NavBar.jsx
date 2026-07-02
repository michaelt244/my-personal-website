// Fixed top navigation. Because the scene converts vertical scroll into
// horizontal movement, jumping to a zone = scrolling the window to the matching
// Y offset. During the pinned range, scrollY (px) ≈ the track's horizontal
// offset (px), so target scrollY = (zone left in vw)/100 * innerWidth.
const zones = [
  { label: 'Kickoff', vw: 0 },
  { label: 'Education', vw: 100 },
  { label: 'Experience', vw: 200 },
  { label: 'Projects', vw: 348 },
  { label: 'Leadership', vw: 480 },
  { label: 'Goal', vw: 524 },
];

function goTo(vw) {
  const top = (vw / 100) * window.innerWidth;
  window.scrollTo({ top, behavior: 'smooth' });
}

export default function NavBar() {
  return (
    <nav
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        display: 'flex',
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
      {zones.map((z) => (
        <button
          key={z.label}
          onClick={() => goTo(z.vw)}
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: 13,
            fontWeight: 600,
            color: '#8C1515',
            background: 'transparent',
            border: '2px solid #8C1515',
            borderRadius: 20,
            padding: '4px 14px',
            cursor: 'pointer',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#8C1515';
            e.currentTarget.style.color = 'white';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = '#8C1515';
          }}
        >
          {z.label}
        </button>
      ))}
    </nav>
  );
}
