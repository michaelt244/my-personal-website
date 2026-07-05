import Confetti from '../Confetti';
import { useReveal } from '../../hooks/useReveal';

export default function ZoneGoal() {
  const [ref, , revealStyle] = useReveal();
  return (
    <>
      <Confetti left="500vw" width="100vw" />
      <div ref={ref} style={{ position: 'absolute', left: '540vw', bottom: '46%', zIndex: 55, ...revealStyle }}>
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
