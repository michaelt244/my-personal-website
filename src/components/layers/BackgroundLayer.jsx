import { stadiumBg } from '../../assets/generated/images';

// Per-zone background panels. Each zone owns a horizontal slice of the track and
// its panels OVERLAP their neighbors, with the edges masked to transparent so
// moving from one zone to the next is a smooth cross-fade instead of a hard cut.
//
// For now each panel is an atmosphere "tint" laid over the shared stadium art so
// the transitions read immediately. This config is the single place to swap in
// real scene art later (tunnel, locker room, trophy room, etc.) — give a panel
// an `image` and it renders that instead of / on top of the stadium.
const panels = [
  { key: 'hero',       start: 0,   end: 120, tint: 'rgba(135,206,235,0.00)' },
  { key: 'education',  start: 100, end: 220, tint: 'rgba(70,150,220,0.16)' },
  { key: 'experience', start: 200, end: 360, tint: 'rgba(140,21,21,0.16)' },
  { key: 'projects',   start: 340, end: 500, tint: 'rgba(214,160,30,0.30)' }, // golden trophy glow
  { key: 'leadership', start: 480, end: 545, tint: 'rgba(60,42,95,0.22)' },
  { key: 'goal',       start: 520, end: 600, tint: 'rgba(255,120,55,0.28)' }, // sunset finish
];

// mask: fade each panel in over its first 14% and out over its last 14% so
// adjacent (overlapping) panels blend through each other.
const edgeMask =
  'linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)';

export default function BackgroundLayer() {
  return (
    <>
      {/* Shared stadium panorama, tiled across the whole track */}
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

      {/* Cross-fading per-zone atmosphere panels */}
      {panels.map((p) => (
        <div
          key={p.key}
          className="absolute top-0 bottom-0 z-[1]"
          style={{
            left: `${p.start}vw`,
            width: `${p.end - p.start}vw`,
            background: p.image
              ? `url(${p.image}) center/cover no-repeat`
              : p.tint,
            maskImage: edgeMask,
            WebkitMaskImage: edgeMask,
            pointerEvents: 'none',
          }}
        />
      ))}
    </>
  );
}
