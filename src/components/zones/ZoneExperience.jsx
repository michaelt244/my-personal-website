import Teammate from '../Teammate';

// Base kit is bright blue (~217° hue); `hue` rotates it toward each company color.
const experiences = [
  {
    jerseyNumber: '22',
    company: 'Meta',
    role: 'SWE Intern · C#, Unity',
    dates: 'Jun – Jul 2022',
    bullets: ['VR shooting game in Unity for Meta Quest', 'Physics-based hand gesture interactions'],
    hue: 0,
    offsetX: '208vw',
  },
  {
    jerseyNumber: '25',
    company: 'HFSV',
    role: 'Data Engineering Intern',
    dates: 'Jun – Aug 2025',
    bullets: ['Cut manual data entry 60% via Salesforce ETL', '23 executive dashboards for board stakeholders'],
    hue: -80,
    offsetX: '236vw',
  },
  {
    jerseyNumber: '7',
    company: 'Wave',
    role: 'Lead Backend Engineer',
    dates: 'Oct 2025 – Present',
    bullets: ['150+ DAU, 10K+ daily requests', '85% feed latency reduction (400ms → 60ms)', 'Personalized feed ranking model'],
    hue: 70,
    offsetX: '264vw',
  },
  {
    jerseyNumber: '26',
    company: 'IBM',
    role: 'SWE Intern · ML/AI',
    dates: 'Jun – Sep 2026',
    bullets: ['Self-diagnostic pipeline for watsonx Orchestrate', 'Automated failover across orchestration layers'],
    hue: 0,
    brightness: 0.55,
    offsetX: '292vw',
  },
];

export default function ZoneExperience() {
  return (
    <>
      {experiences.map((exp) => (
        <Teammate key={exp.company} {...exp} />
      ))}
    </>
  );
}
