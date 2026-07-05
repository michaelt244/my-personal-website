import { useState } from 'react';
import { teammate as teammateImg } from '../assets/generated/images';
import InfoCard from './InfoCard';
import { useReveal } from '../hooks/useReveal';

// `hue` rotates the base blue kit toward each company's color; `brightness` optional.
export default function Teammate({
  jerseyNumber,
  company,
  role,
  dates,
  bullets,
  hue = 0,
  brightness = 1,
  offsetX,
  offsetBottom,
}) {
  const [hovered, setHovered] = useState(false);
  const [ref, , revealStyle] = useReveal();

  return (
    <div
      ref={ref}
      style={{
        position: 'absolute',
        bottom: offsetBottom ?? '6%',
        left: offsetX,
        zIndex: 45,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        cursor: 'pointer',
        ...revealStyle,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={{ position: 'absolute', bottom: '100%', marginBottom: 8, zIndex: 60 }}>
        <InfoCard title={company} subtitle={role} dates={dates} bullets={bullets} visible={hovered} />
      </div>

      <div
        className="bob-anim"
        style={{ position: 'relative', animationDelay: `${(parseInt(jerseyNumber, 10) % 5) * 0.4}s` }}
      >
        <img
          src={teammateImg}
          alt={company}
          style={{
            height: '30vh',
            width: 'auto',
            filter: `hue-rotate(${hue}deg) brightness(${brightness}) drop-shadow(3px 5px 6px rgba(0,0,0,0.25))`,
            transform: hovered ? 'translateY(-6px)' : 'none',
            transition: 'transform 0.2s ease',
          }}
        />
        {/* Jersey number on the chest */}
        <span
          style={{
            position: 'absolute',
            top: '36%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            fontFamily: "'Fredoka One', cursive",
            fontSize: '2.6vh',
            color: 'white',
            textShadow: '1px 1px 0 rgba(0,0,0,0.25)',
          }}
        >
          {jerseyNumber}
        </span>
      </div>

      <span
        style={{
          fontSize: 13,
          fontWeight: 700,
          color: '#8C1515',
          background: 'white',
          padding: '2px 10px',
          borderRadius: 8,
          marginTop: 6,
          border: '2px solid #8C1515',
        }}
      >
        {company}
      </span>
    </div>
  );
}
