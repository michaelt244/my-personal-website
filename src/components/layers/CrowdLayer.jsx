export default function CrowdLayer() {
  return (
    <div
      className="absolute z-10"
      style={{
        bottom: '38%',
        left: 0,
        width: '600vw',
        height: '120px',
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          background:
            'repeating-linear-gradient(90deg, #c0392b 0px, #c0392b 12px, #e74c3c 12px, #e74c3c 24px)',
          opacity: 0.6,
          borderRadius: '4px 4px 0 0',
          maskImage: 'url("data:image/svg+xml,' + encodeURIComponent(`
            <svg xmlns="http://www.w3.org/2000/svg" width="200" height="60">
              ${Array.from({ length: 20 }, (_, i) =>
                `<ellipse cx="${i * 10 + 5}" cy="45" rx="5" ry="15"/>`
              ).join('')}
            </svg>
          `) + '")',
        }}
      />
    </div>
  );
}
