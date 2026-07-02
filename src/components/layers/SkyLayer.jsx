import { CLOUD_SVG } from '../../assets/placeholders';

const clouds = [
  { left: '5%', top: '8%', width: 140, delay: '0s' },
  { left: '25%', top: '5%', width: 100, delay: '0.5s' },
  { left: '50%', top: '10%', width: 120, delay: '1s' },
  { left: '72%', top: '6%', width: 90, delay: '1.5s' },
  { left: '90%', top: '9%', width: 130, delay: '0.8s' },
];

export default function SkyLayer() {
  return (
    <div
      className="absolute inset-0 z-0"
      style={{ background: 'linear-gradient(180deg, #87CEEB 0%, #B0E0E6 60%, #90EE90 100%)' }}
    >
      {clouds.map((c, i) => (
        <img
          key={i}
          src={CLOUD_SVG}
          alt=""
          style={{
            position: 'absolute',
            left: c.left,
            top: c.top,
            width: c.width,
            animationDelay: c.delay,
          }}
        />
      ))}
    </div>
  );
}
