import { useState } from 'react';
import { POWERUP_SVG } from '../assets/placeholders';
import InfoCard from './InfoCard';

export default function ProjectBanner({ name, emoji, award, bullets, offsetX, offsetTop }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className="float-anim"
      style={{
        position: 'absolute',
        top: offsetTop ?? '15%',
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
      <div style={{ position: 'absolute', top: '100%', marginTop: 8, zIndex: 60 }}>
        <InfoCard
          title={name}
          subtitle={award}
          bullets={bullets}
          visible={hovered}
        />
      </div>
      <img src={POWERUP_SVG(emoji)} alt={name} width={64} height={64} />
      <span
        style={{
          fontSize: 11,
          fontWeight: 700,
          color: '#8C1515',
          background: 'white',
          padding: '2px 8px',
          borderRadius: 8,
          marginTop: 4,
          border: '2px solid #8C1515',
        }}
      >
        {name}
      </span>
    </div>
  );
}
