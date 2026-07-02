import { GOALPOST_SVG } from '../../assets/placeholders';

export default function ZoneGoal() {
  return (
    <>
      <img
        src={GOALPOST_SVG}
        alt="Goal"
        style={{
          position: 'absolute',
          right: '2vw',
          bottom: '38%',
          zIndex: 48,
          width: 200,
          height: 300,
        }}
      />
      <div style={{ position: 'absolute', left: '520vw', bottom: '50%', zIndex: 55 }}>
        <div className="info-card" style={{ textAlign: 'center', padding: '20px 28px' }}>
          <p className="scene-title" style={{ fontSize: 22 }}>Summer 2027</p>
          <p style={{ fontSize: 14, color: '#555', marginTop: 4 }}>
            Open to SWE & ML Internships
          </p>
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <a href="mailto:mtiburcio@scu.edu" style={{ color: '#8C1515', fontWeight: 600, fontSize: 13 }}>
              mtiburcio@scu.edu
            </a>
            <a href="https://linkedin.com/in/michael-tiburcio" target="_blank" rel="noreferrer"
              style={{ color: '#8C1515', fontWeight: 600, fontSize: 13 }}>LinkedIn</a>
            <a href="https://github.com/michaelt244" target="_blank" rel="noreferrer"
              style={{ color: '#8C1515', fontWeight: 600, fontSize: 13 }}>GitHub</a>
          </div>
        </div>
      </div>
    </>
  );
}
