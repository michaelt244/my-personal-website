import Teammate from '../Teammate';

const experiences = [
  {
    jerseyNumber: '22',
    company: 'Meta',
    role: 'SWE Intern · C#, Unity',
    dates: 'Jun – Jul 2022',
    bullets: ['VR shooting game in Unity for Meta Quest', 'Physics-based hand gesture interactions'],
    color: '#1877F2',
    offsetX: '210vw',
  },
  {
    jerseyNumber: '25',
    company: 'HFSV',
    role: 'Data Engineering Intern',
    dates: 'Jun – Aug 2025',
    bullets: ['Cut manual data entry 60% via Salesforce ETL', '23 executive dashboards for board stakeholders'],
    color: '#27ae60',
    offsetX: '240vw',
  },
  {
    jerseyNumber: '25b',
    company: 'Wave',
    role: 'Lead Backend Engineer',
    dates: 'Oct 2025 – Present',
    bullets: ['150+ DAU, 10K+ daily requests', '85% feed latency reduction (400ms → 60ms)', 'Personalized feed ranking model'],
    color: '#8e44ad',
    offsetX: '270vw',
  },
  {
    jerseyNumber: '26',
    company: 'IBM',
    role: 'SWE Intern · ML/AI',
    dates: 'Jun – Sep 2026',
    bullets: ['Self-diagnostic pipeline for watsonx Orchestrate', 'Automated failover across orchestration layers'],
    color: '#1a1a2e',
    offsetX: '300vw',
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
