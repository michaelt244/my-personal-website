import Character from '../Character';
import ZoneExperience from '../zones/ZoneExperience';
import ZoneProjects from '../zones/ZoneProjects';
import ZoneLeadership from '../zones/ZoneLeadership';

export default function ForegroundLayer() {
  return (
    <div className="absolute inset-0 z-40" style={{ width: '600vw' }}>
      <Character />
      <ZoneExperience />
      <ZoneProjects />
      <ZoneLeadership />
    </div>
  );
}
