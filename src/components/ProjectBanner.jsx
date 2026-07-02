import { useState } from 'react';
import { powerup } from '../assets/generated/images';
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
      <div style={{ position: 'relative' }}>
        <img
          src={powerup}
          alt={name}
          style={{ width: 96, height: 96, filter: 'drop-shadow(3px 5px 6px rgba(0,0,0,0.25))' }}
        />
        <span
          style={{
            position: 'absolute',
            top: '42%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            fontSize: 34,
          }}
        >
          {emoji}
        </span>
      </div>
      <span
        style={{
          fontSize: 13,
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
