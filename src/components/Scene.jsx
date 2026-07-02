import { useHorizontalScroll } from '../hooks/useHorizontalScroll';
import SkyLayer from './layers/SkyLayer';
import CrowdLayer from './layers/CrowdLayer';
import FieldLayer from './layers/FieldLayer';
import ForegroundLayer from './layers/ForegroundLayer';
import ZoneHero from './zones/ZoneHero';
import ZoneEducation from './zones/ZoneEducation';
import ZoneGoal from './zones/ZoneGoal';

export default function Scene() {
  const { containerRef, trackRef } = useHorizontalScroll(6);

  return (
    <section
      ref={containerRef}
      style={{ height: '100vh', overflow: 'hidden', position: 'relative' }}
    >
      <div
        ref={trackRef}
        style={{
          display: 'flex',
          width: '600vw',
          height: '100vh',
          position: 'relative',
        }}
      >
        <SkyLayer />
        <CrowdLayer />
        <FieldLayer />
        <ForegroundLayer />

        <ZoneHero />
        <ZoneEducation />
        <ZoneGoal />
      </div>
    </section>
  );
}
