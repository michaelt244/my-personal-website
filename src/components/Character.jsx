import { character } from '../assets/generated/images';

export default function Character() {
  return (
    <div
      className="character-walk"
      style={{
        position: 'absolute',
        bottom: '6%',
        left: '4vw',
        zIndex: 50,
        userSelect: 'none',
        pointerEvents: 'none',
      }}
    >
      <img
        src={character}
        alt="Michael Tiburcio"
        style={{
          height: '46vh',
          width: 'auto',
          // Flip so the character faces right — the world scrolls left, so this
          // reads as running forward instead of backwards.
          transform: 'scaleX(-1)',
          filter: 'drop-shadow(-6px 8px 10px rgba(0,0,0,0.25))',
        }}
      />
    </div>
  );
}
