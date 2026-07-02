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
    <div ref={containerRef} style={{ height: '600vh', position: 'relative' }}>
      <div
        style={{
          position: 'sticky',
          top: 0,
          height: '100vh',
          overflow: 'hidden',
        }}
      >
        <div
          ref={trackRef}
          style={{
            display: 'flex',
            width: '600vw',
            height: '100%',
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
      </div>
    </div>
  );
}
