import { SCU_LOGO_SVG } from '../../assets/placeholders';
import { mascot } from '../../assets/generated/images';
import { useReveal } from '../../hooks/useReveal';

export default function ZoneEducation() {
  const [ref, , revealStyle] = useReveal();
  return (
    <>
      {/* Buck the Bronco on the field */}
      <img
        src={mascot}
        alt="Buck the Bronco"
        className="character-walk"
        style={{
          position: 'absolute',
          left: '132vw',
          bottom: '6%',
          zIndex: 46,
          height: '34vh',
          width: 'auto',
          filter: 'drop-shadow(4px 6px 8px rgba(0,0,0,0.25))',
          pointerEvents: 'none',
        }}
      />

      <div ref={ref} style={{ position: 'absolute', left: '108vw', bottom: '46%', zIndex: 55, ...revealStyle }}>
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
    </>
  );
}
