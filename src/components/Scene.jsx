import { useHorizontalScroll } from '../hooks/useHorizontalScroll';
import BackgroundLayer from './layers/BackgroundLayer';
import ForegroundLayer from './layers/ForegroundLayer';
import Character from './Character';
import Clouds from './Clouds';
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
        <BackgroundLayer />
        <ForegroundLayer />

        <ZoneHero />
        <ZoneEducation />
        <ZoneGoal />
      </div>

      {/* Drifting clouds — ambient motion layer over the outdoor zones */}
      <Clouds />

      {/* Character stays on-screen "running" while the world scrolls behind it */}
      <Character />
    </section>
  );
}
