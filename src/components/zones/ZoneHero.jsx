import { useReveal } from '../../hooks/useReveal';

export default function ZoneHero() {
  const [ref, , revealStyle] = useReveal();
  return (
    <div ref={ref} style={{ position: 'absolute', left: '24vw', bottom: '46%', zIndex: 55, ...revealStyle }}>
      <div className="info-card" style={{ textAlign: 'center', padding: '20px 28px' }}>
        <h1 className="scene-title" style={{ fontSize: 36 }}>Michael Tiburcio</h1>
        <p style={{ fontSize: 15, color: '#555', marginTop: 6 }}>
          Software Engineer · ML · Builder
        </p>
        <div style={{ marginTop: 12, display: 'flex', gap: 12, justifyContent: 'center' }}>
          <a href="https://github.com/michaelt244" target="_blank" rel="noreferrer"
            style={{ color: '#8C1515', fontWeight: 600, fontSize: 13 }}>GitHub</a>
          <a href="https://linkedin.com/in/michael-tiburcio" target="_blank" rel="noreferrer"
            style={{ color: '#8C1515', fontWeight: 600, fontSize: 13 }}>LinkedIn</a>
          <a href="mailto:mtiburcio@scu.edu"
            style={{ color: '#8C1515', fontWeight: 600, fontSize: 13 }}>Email</a>
        </div>
      </div>
    </div>
  );
}
