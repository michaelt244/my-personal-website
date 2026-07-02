import { SCU_LOGO_SVG } from '../../assets/placeholders';

export default function ZoneEducation() {
  return (
    <div style={{ position: 'absolute', left: '105vw', bottom: '42%', zIndex: 55 }}>
      <div className="info-card" style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
        <img src={SCU_LOGO_SVG} alt="SCU" width={64} height={64} />
        <div>
          <p className="scene-title" style={{ fontSize: 18 }}>Santa Clara University</p>
          <p style={{ fontSize: 13, color: '#555' }}>B.S. Computer Science & Engineering</p>
          <p style={{ fontSize: 13, color: '#555' }}>Minor: Applied Mathematics</p>
          <p style={{ fontSize: 13, marginTop: 4 }}>
            <strong>GPA:</strong> 3.6 · Class of 2028
          </p>
          <p style={{ fontSize: 11, color: '#888', marginTop: 6 }}>
            Algorithms · ML · AI · Networks · OS · Linear Algebra
          </p>
        </div>
      </div>
    </div>
  );
}
