// Placeholder SVG data URIs — replace with Midjourney-generated PNGs

export const CHARACTER_SVG = `data:image/svg+xml,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="80" height="160" viewBox="0 0 80 160">
  <circle cx="40" cy="30" r="20" fill="#8B4513"/>
  <rect x="20" y="50" width="40" height="50" rx="6" fill="#8C1515"/>
  <rect x="20" y="95" width="18" height="25" rx="4" fill="white"/>
  <rect x="42" y="95" width="18" height="25" rx="4" fill="white"/>
  <rect x="22" y="118" width="14" height="28" rx="4" fill="#8B4513"/>
  <rect x="44" y="118" width="14" height="28" rx="4" fill="#8B4513"/>
  <ellipse cx="29" cy="148" rx="12" ry="6" fill="#222"/>
  <ellipse cx="51" cy="148" rx="12" ry="6" fill="#222"/>
  <text x="40" y="80" text-anchor="middle" font-size="14" fill="white" font-weight="bold">10</text>
</svg>
`)}`;

export const BALL_SVG = `data:image/svg+xml,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
  <circle cx="16" cy="16" r="15" fill="white" stroke="#222" stroke-width="2"/>
  <polygon points="16,4 20,12 28,12 22,18 24,26 16,21 8,26 10,18 4,12 12,12" fill="#222" opacity="0.3"/>
</svg>
`)}`;

export const GOALPOST_SVG = `data:image/svg+xml,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300" viewBox="0 0 200 300">
  <rect x="10" y="100" width="12" height="200" fill="white" stroke="#ccc" stroke-width="2"/>
  <rect x="178" y="100" width="12" height="200" fill="white" stroke="#ccc" stroke-width="2"/>
  <rect x="10" y="100" width="180" height="12" fill="white" stroke="#ccc" stroke-width="2"/>
  <line x1="22" y1="112" x2="178" y2="300" stroke="#ddd" stroke-width="1"/>
  <line x1="60" y1="112" x2="178" y2="300" stroke="#ddd" stroke-width="1"/>
  <line x1="100" y1="112" x2="178" y2="300" stroke="#ddd" stroke-width="1"/>
  <line x1="140" y1="112" x2="178" y2="300" stroke="#ddd" stroke-width="1"/>
</svg>
`)}`;

export const SCU_LOGO_SVG = `data:image/svg+xml,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100">
  <circle cx="50" cy="50" r="48" fill="#8C1515" stroke="white" stroke-width="3"/>
  <text x="50" y="45" text-anchor="middle" font-size="18" fill="white" font-weight="bold" font-family="serif">SCU</text>
  <text x="50" y="68" text-anchor="middle" font-size="11" fill="white" font-family="serif">BRONCOS</text>
</svg>
`)}`;

export const TEAMMATE_SVG = (jerseyNumber, color = '#555') => `data:image/svg+xml,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="60" height="120" viewBox="0 0 60 120">
  <circle cx="30" cy="22" r="16" fill="#8B4513"/>
  <rect x="12" y="38" width="36" height="38" rx="5" fill="${color}"/>
  <text x="30" y="62" text-anchor="middle" font-size="14" fill="white" font-weight="bold">${jerseyNumber}</text>
  <rect x="12" y="72" width="16" height="20" rx="3" fill="white"/>
  <rect x="32" y="72" width="16" height="20" rx="3" fill="white"/>
  <rect x="13" y="90" width="13" height="22" rx="3" fill="#8B4513"/>
  <rect x="34" y="90" width="13" height="22" rx="3" fill="#8B4513"/>
  <ellipse cx="20" cy="113" rx="10" ry="5" fill="#222"/>
  <ellipse cx="41" cy="113" rx="10" ry="5" fill="#222"/>
</svg>
`)}`;

export const POWERUP_SVG = (emoji) => `data:image/svg+xml,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
  <rect x="2" y="2" width="60" height="60" rx="12" fill="#FFD700" stroke="#8C1515" stroke-width="3"/>
  <text x="32" y="44" text-anchor="middle" font-size="32">${emoji}</text>
</svg>
`)}`;

export const CLOUD_SVG = `data:image/svg+xml,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="120" height="60" viewBox="0 0 120 60">
  <ellipse cx="60" cy="45" rx="55" ry="22" fill="white" opacity="0.9"/>
  <ellipse cx="40" cy="38" rx="30" ry="22" fill="white" opacity="0.9"/>
  <ellipse cx="80" cy="38" rx="28" ry="20" fill="white" opacity="0.9"/>
  <ellipse cx="60" cy="30" rx="25" ry="20" fill="white" opacity="0.9"/>
</svg>
`)}`;
