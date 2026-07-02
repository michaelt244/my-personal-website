import { stadiumBg } from '../../assets/generated/images';

// Full-height paper-cut stadium panorama, tiled horizontally across the whole track.
export default function BackgroundLayer() {
  return (
    <div
      className="absolute inset-0 z-0"
      style={{
        width: '600vw',
        height: '100%',
        backgroundImage: `url(${stadiumBg})`,
        backgroundRepeat: 'repeat-x',
        backgroundSize: 'auto 100%',
        backgroundPosition: 'left bottom',
      }}
    />
  );
}
