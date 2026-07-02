import { CHARACTER_SVG, BALL_SVG } from '../assets/placeholders';

export default function Character() {
  return (
    <div
      className="character-walk"
      style={{
        position: 'absolute',
        bottom: '40%',
        left: '60px',
        zIndex: 50,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        userSelect: 'none',
      }}
    >
      <img src={CHARACTER_SVG} alt="Michael" width={80} height={160} />
      <img
        src={BALL_SVG}
        alt=""
        width={32}
        height={32}
        style={{ marginTop: -8, marginLeft: 20 }}
      />
    </div>
  );
}
