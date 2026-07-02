import { useState } from 'react';
import { TEAMMATE_SVG } from '../assets/placeholders';
import InfoCard from './InfoCard';

export default function Teammate({ jerseyNumber, company, role, dates, bullets, color, offsetX, offsetBottom }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      style={{
        position: 'absolute',
        bottom: offsetBottom ?? '40%',
        left: offsetX,
        zIndex: 45,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        cursor: 'pointer',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={{ position: 'absolute', bottom: '100%', marginBottom: 8, zIndex: 60 }}>
        <InfoCard
          title={company}
          subtitle={role}
          dates={dates}
          bullets={bullets}
          visible={hovered}
        />
      </div>
      <img
        src={TEAMMATE_SVG(jerseyNumber, color)}
        alt={company}
        width={60}
        height={120}
        style={{ filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.3))' }}
      />
      <span style={{ fontSize: 10, fontWeight: 600, color: '#333', marginTop: 2 }}>{company}</span>
    </div>
  );
}
