import ProjectBanner from '../ProjectBanner';

const projects = [
  {
    name: 'Catch',
    emoji: '🏆',
    award: '1st Place — AWS × INRIX Hackathon',
    bullets: ['YOLOv8 real-time fall detection at 30+ FPS', 'AWS event-driven pipeline + Twilio alerts', '3-stage fall confirmation state machine'],
    offsetX: '315vw',
    offsetTop: '12%',
  },
  {
    name: 'Penguin',
    emoji: '🐧',
    award: '1st Place — SCU ACM × AI Hack-a-Stack',
    bullets: ['AI agent in iMessage via BlueBubbles + AppleScript', '5-tier LLM routing (1.5B → 14B models)', '~65% queries routed to sub-2B models'],
    offsetX: '350vw',
    offsetTop: '10%',
  },
  {
    name: 'SightLine',
    emoji: '👁️',
    award: 'Real-Time Vision Assistant for Blind Users',
    bullets: ['<2s audio descriptions from Meta Ray-Ban frames', '60% API cost reduction via semantic hashing', 'Hot-swappable LLaVA / Gemini Flash vision layer'],
    offsetX: '385vw',
    offsetTop: '14%',
  },
];

export default function ZoneProjects() {
  return (
    <>
      {projects.map((p) => (
        <ProjectBanner key={p.name} {...p} />
      ))}
      <div style={{ position: 'absolute', left: '350vw', top: '64%', zIndex: 55 }}>
        <a
          href="https://github.com/michaelt244"
          target="_blank"
          rel="noreferrer"
          className="info-card"
          style={{ display: 'block', textAlign: 'center', textDecoration: 'none', color: '#8C1515', fontWeight: 700 }}
        >
          + More on GitHub →
        </a>
      </div>
    </>
  );
}
