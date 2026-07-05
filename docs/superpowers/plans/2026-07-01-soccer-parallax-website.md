# Soccer Parallax Personal Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a horizontally-scrolling, paper-cut-style parallax personal website where a stylized character (Michael in SCU Broncos kit) runs left→right across a soccer field, with each field zone representing a life chapter (Hero → Education → Experience → Projects → Leadership → Goal/Contact).

**Architecture:** A single React page with a GSAP ScrollTrigger-pinned scene that converts vertical scroll into horizontal camera movement. Six zone components are laid out side-by-side inside the pinned container. Parallax depth is achieved by moving CSS layers (sky, crowd, field, foreground) at different scroll speeds via GSAP.

**Tech Stack:** React 19 (Vite), GSAP + ScrollTrigger, Tailwind CSS 3, placeholder SVG assets (to be replaced with Midjourney-generated PNGs)

---

## File Map

| File | Responsibility |
|------|---------------|
| `src/hooks/useHorizontalScroll.js` | Sets up GSAP ScrollTrigger horizontal pin + returns scroll progress |
| `src/components/Scene.jsx` | Outer pinned container, mounts all layers and zones |
| `src/components/layers/SkyLayer.jsx` | Slowest parallax layer (0.2x) — sky gradient + clouds |
| `src/components/layers/CrowdLayer.jsx` | Mid-slow layer (0.4x) — stadium crowd silhouette |
| `src/components/layers/FieldLayer.jsx` | Mid layer (0.6x) — grass, field lines |
| `src/components/layers/ForegroundLayer.jsx` | Fast layer (1x) — character, teammates, props |
| `src/components/Character.jsx` | Walking character sprite with CSS animation |
| `src/components/Teammate.jsx` | Teammate silhouette + hover card (company, role, dates) |
| `src/components/ProjectBanner.jsx` | Floating power-up banner with project details |
| `src/components/InfoCard.jsx` | Reusable pop-up card (used by Teammate + ProjectBanner) |
| `src/components/zones/ZoneHero.jsx` | Center circle, name, tagline, social links |
| `src/components/zones/ZoneEducation.jsx` | SCU scoreboard, GPA, coursework |
| `src/components/zones/ZoneExperience.jsx` | Four teammates (Meta, HFSV, Wave, IBM) |
| `src/components/zones/ZoneProjects.jsx` | Three project banners + GitHub link |
| `src/components/zones/ZoneLeadership.jsx` | MLT + ColorStack crowd banners |
| `src/components/zones/ZoneGoal.jsx` | Goalpost, Summer 2027, contact info |
| `src/assets/placeholders.js` | SVG data URIs for all placeholder assets |
| `src/index.css` | Base styles, custom fonts, CSS animations |
| `src/App.jsx` | Root — mounts Scene, no router needed |

---

## Task 1: Install GSAP and scaffold file structure

**Files:**
- Modify: `package.json`
- Create: all files listed in File Map (empty stubs)

- [ ] **Step 1: Install GSAP**

```bash
cd /Users/michaeltiburcio/my-personal-website
npm install gsap
```

Expected output: `added 1 package` (gsap ~3.x)

- [ ] **Step 2: Create directory structure**

```bash
mkdir -p src/components/layers src/components/zones src/hooks src/assets
```

- [ ] **Step 3: Create empty stub files**

```bash
touch src/hooks/useHorizontalScroll.js
touch src/components/Scene.jsx
touch src/components/layers/SkyLayer.jsx
touch src/components/layers/CrowdLayer.jsx
touch src/components/layers/FieldLayer.jsx
touch src/components/layers/ForegroundLayer.jsx
touch src/components/Character.jsx
touch src/components/Teammate.jsx
touch src/components/ProjectBanner.jsx
touch src/components/InfoCard.jsx
touch src/components/zones/ZoneHero.jsx
touch src/components/zones/ZoneEducation.jsx
touch src/components/zones/ZoneExperience.jsx
touch src/components/zones/ZoneProjects.jsx
touch src/components/zones/ZoneLeadership.jsx
touch src/components/zones/ZoneGoal.jsx
touch src/assets/placeholders.js
```

- [ ] **Step 4: Commit**

```bash
git add package.json package-lock.json src/
git commit -m "chore: install gsap, scaffold component structure"
```

---

## Task 2: Base styles and placeholder assets

**Files:**
- Modify: `src/index.css`
- Create: `src/assets/placeholders.js`

- [ ] **Step 1: Write base styles**

Replace `src/index.css` with:

```css
@import url('https://fonts.googleapis.com/css2?family=Fredoka+One&family=Inter:wght@400;600&display=swap');

*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html, body, #root {
  width: 100%;
  height: 100%;
  overflow-x: hidden;
}

body {
  font-family: 'Inter', sans-serif;
  background: #87CEEB;
}

.scene-title {
  font-family: 'Fredoka One', cursive;
  color: #8C1515;
}

/* Walking character animation */
@keyframes walk-bob {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-4px); }
}

.character-walk {
  animation: walk-bob 0.5s ease-in-out infinite;
}

/* Float animation for project banners */
@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-8px); }
}

.float-anim {
  animation: float 2s ease-in-out infinite;
}

/* Info card */
.info-card {
  background: rgba(255,255,255,0.95);
  border: 3px solid #8C1515;
  border-radius: 12px;
  padding: 12px 16px;
  box-shadow: 4px 4px 0px #8C1515;
  pointer-events: none;
}
```

- [ ] **Step 2: Write placeholder SVG assets**

Write `src/assets/placeholders.js`:

```js
// Placeholder SVG data URIs — replace with Midjourney-generated PNGs

export const CHARACTER_SVG = `data:image/svg+xml,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" width="80" height="160" viewBox="0 0 80 160">
  <!-- Body -->
  <circle cx="40" cy="30" r="20" fill="#8B4513"/>
  <!-- Torso (SCU red) -->
  <rect x="20" y="50" width="40" height="50" rx="6" fill="#8C1515"/>
  <!-- Shorts (white) -->
  <rect x="20" y="95" width="18" height="25" rx="4" fill="white"/>
  <rect x="42" y="95" width="18" height="25" rx="4" fill="white"/>
  <!-- Legs -->
  <rect x="22" y="118" width="14" height="28" rx="4" fill="#8B4513"/>
  <rect x="44" y="118" width="14" height="28" rx="4" fill="#8B4513"/>
  <!-- Shoes -->
  <ellipse cx="29" cy="148" rx="12" ry="6" fill="#222"/>
  <ellipse cx="51" cy="148" rx="12" ry="6" fill="#222"/>
  <!-- Number 10 on jersey -->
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
  <!-- Posts -->
  <rect x="10" y="100" width="12" height="200" fill="white" stroke="#ccc" stroke-width="2"/>
  <rect x="178" y="100" width="12" height="200" fill="white" stroke="#ccc" stroke-width="2"/>
  <!-- Crossbar -->
  <rect x="10" y="100" width="180" height="12" fill="white" stroke="#ccc" stroke-width="2"/>
  <!-- Net lines -->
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
```

- [ ] **Step 3: Commit**

```bash
git add src/index.css src/assets/placeholders.js
git commit -m "feat: add base styles and SVG placeholder assets"
```

---

## Task 3: Horizontal scroll hook

**Files:**
- Create: `src/hooks/useHorizontalScroll.js`

- [ ] **Step 1: Write the hook**

```js
// src/hooks/useHorizontalScroll.js
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Pins a container and converts vertical scroll into horizontal movement.
 * @param {number} numSections - number of full-screen zones (default 6)
 * @returns {{ containerRef, trackRef }}
 *   containerRef — attach to the outer wrapper div (height = numSections * 100vh)
 *   trackRef     — attach to the inner horizontal strip
 */
export function useHorizontalScroll(numSections = 6) {
  const containerRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const track = trackRef.current;
    if (!container || !track) return;

    const totalWidth = track.scrollWidth;
    const viewportWidth = window.innerWidth;
    const travelDistance = totalWidth - viewportWidth;

    const ctx = gsap.context(() => {
      gsap.to(track, {
        x: -travelDistance,
        ease: 'none',
        scrollTrigger: {
          trigger: container,
          start: 'top top',
          end: () => `+=${travelDistance}`,
          scrub: 1,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
    }, container);

    return () => ctx.revert();
  }, [numSections]);

  return { containerRef, trackRef };
}
```

- [ ] **Step 2: Commit**

```bash
git add src/hooks/useHorizontalScroll.js
git commit -m "feat: add GSAP horizontal scroll hook"
```

---

## Task 4: Parallax layers

**Files:**
- Create: `src/components/layers/SkyLayer.jsx`
- Create: `src/components/layers/CrowdLayer.jsx`
- Create: `src/components/layers/FieldLayer.jsx`

- [ ] **Step 1: Write SkyLayer**

```jsx
// src/components/layers/SkyLayer.jsx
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
```

- [ ] **Step 2: Write CrowdLayer**

```jsx
// src/components/layers/CrowdLayer.jsx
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
      {/* Crowd silhouette — repeating gradient rows */}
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
```

- [ ] **Step 3: Write FieldLayer**

```jsx
// src/components/layers/FieldLayer.jsx
export default function FieldLayer() {
  // Alternating dark/light green grass stripes
  const stripes = Array.from({ length: 12 }, (_, i) => i);

  return (
    <div
      className="absolute z-20"
      style={{ bottom: 0, left: 0, width: '600vw', height: '40%' }}
    >
      {/* Grass stripes */}
      <div className="absolute inset-0 flex">
        {stripes.map((i) => (
          <div
            key={i}
            style={{
              flex: 1,
              background: i % 2 === 0 ? '#2d8a3e' : '#27a348',
            }}
          />
        ))}
      </div>

      {/* Field lines */}
      <svg
        className="absolute inset-0"
        width="600vw"
        height="100%"
        style={{ width: '600vw' }}
        preserveAspectRatio="none"
      >
        {/* Center line */}
        <line x1="50vw" y1="0" x2="50vw" y2="100%" stroke="rgba(255,255,255,0.7)" strokeWidth="3"/>
        {/* Center circle */}
        <circle cx="50vw" cy="50%" r="60" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="3"/>
        {/* Penalty boxes per section */}
        <rect x="80vw" y="20%" width="80" height="60%" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2"/>
        <rect x="220vw" y="25%" width="80" height="50%" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2"/>
        <rect x="380vw" y="25%" width="80" height="50%" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2"/>
        {/* Goal line at right */}
        <line x1="570vw" y1="0" x2="570vw" y2="100%" stroke="rgba(255,255,255,0.7)" strokeWidth="4"/>
      </svg>
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add src/components/layers/
git commit -m "feat: add parallax field, sky, and crowd layers"
```

---

## Task 5: Character component

**Files:**
- Create: `src/components/Character.jsx`

- [ ] **Step 1: Write Character**

```jsx
// src/components/Character.jsx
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
      {/* Ball at feet */}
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
```

- [ ] **Step 2: Commit**

```bash
git add src/components/Character.jsx
git commit -m "feat: add walking character component"
```

---

## Task 6: InfoCard and Teammate components

**Files:**
- Create: `src/components/InfoCard.jsx`
- Create: `src/components/Teammate.jsx`

- [ ] **Step 1: Write InfoCard**

```jsx
// src/components/InfoCard.jsx
export default function InfoCard({ title, subtitle, dates, bullets = [], visible }) {
  if (!visible) return null;
  return (
    <div className="info-card" style={{ minWidth: 220, maxWidth: 280 }}>
      <p className="scene-title" style={{ fontSize: 16 }}>{title}</p>
      {subtitle && <p style={{ fontSize: 13, color: '#555', marginTop: 2 }}>{subtitle}</p>}
      {dates && <p style={{ fontSize: 11, color: '#888', marginTop: 2 }}>{dates}</p>}
      {bullets.length > 0 && (
        <ul style={{ marginTop: 8, paddingLeft: 16, fontSize: 12 }}>
          {bullets.map((b, i) => <li key={i} style={{ marginBottom: 4 }}>{b}</li>)}
        </ul>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Write Teammate**

```jsx
// src/components/Teammate.jsx
import { useState } from 'react';
import { TEAMMATE_SVG } from '../assets/placeholders';
import InfoCard from './InfoCard';

export default function Teammate({ jerseyNumber, company, role, dates, bullets, color, offsetX, offsetBottom }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      style={{
        position: 'absolute',
        bottom: offsetBottom ?? '40%',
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
      <div style={{ position: 'absolute', bottom: '100%', marginBottom: 8, zIndex: 60 }}>
        <InfoCard
          title={company}
          subtitle={role}
          dates={dates}
          bullets={bullets}
          visible={hovered}
        />
      </div>
      <img
        src={TEAMMATE_SVG(jerseyNumber, color)}
        alt={company}
        width={60}
        height={120}
        style={{ filter: 'drop-shadow(2px 2px 4px rgba(0,0,0,0.3))' }}
      />
      <span style={{ fontSize: 10, fontWeight: 600, color: '#333', marginTop: 2 }}>{company}</span>
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/InfoCard.jsx src/components/Teammate.jsx
git commit -m "feat: add InfoCard and Teammate components"
```

---

## Task 7: ProjectBanner component

**Files:**
- Create: `src/components/ProjectBanner.jsx`

- [ ] **Step 1: Write ProjectBanner**

```jsx
// src/components/ProjectBanner.jsx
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
```

- [ ] **Step 2: Commit**

```bash
git add src/components/ProjectBanner.jsx
git commit -m "feat: add ProjectBanner floating power-up component"
```

---

## Task 8: Six zone components

**Files:**
- Create: `src/components/zones/ZoneHero.jsx`
- Create: `src/components/zones/ZoneEducation.jsx`
- Create: `src/components/zones/ZoneExperience.jsx`
- Create: `src/components/zones/ZoneProjects.jsx`
- Create: `src/components/zones/ZoneLeadership.jsx`
- Create: `src/components/zones/ZoneGoal.jsx`

- [ ] **Step 1: Write ZoneHero**

```jsx
// src/components/zones/ZoneHero.jsx
export default function ZoneHero() {
  return (
    <div style={{ position: 'absolute', left: '8vw', bottom: '42%', zIndex: 55 }}>
      <div className="info-card" style={{ textAlign: 'center', padding: '20px 28px' }}>
        <h1 className="scene-title" style={{ fontSize: 36 }}>Michael Tiburcio</h1>
        <p style={{ fontSize: 15, color: '#555', marginTop: 6 }}>
          Software Engineer · ML · Builder
        </p>
        <div style={{ marginTop: 12, display: 'flex', gap: 12, justifyContent: 'center' }}>
          <a href="https://github.com/michaelt244" target="_blank" rel="noreferrer"
            style={{ color: '#8C1515', fontWeight: 600, fontSize: 13 }}>GitHub</a>
          <a href="https://linkedin.com/in/michael-tiburcio" target="_blank" rel="noreferrer"
            style={{ color: '#8C1515', fontWeight: 600, fontSize: 13 }}>LinkedIn</a>
          <a href="mailto:mtiburcio@scu.edu"
            style={{ color: '#8C1515', fontWeight: 600, fontSize: 13 }}>Email</a>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Write ZoneEducation**

```jsx
// src/components/zones/ZoneEducation.jsx
import { SCU_LOGO_SVG } from '../../assets/placeholders';

export default function ZoneEducation() {
  return (
    <div style={{ position: 'absolute', left: '105vw', bottom: '42%', zIndex: 55 }}>
      <div className="info-card" style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
        <img src={SCU_LOGO_SVG} alt="SCU" width={64} height={64} />
        <div>
          <p className="scene-title" style={{ fontSize: 18 }}>Santa Clara University</p>
          <p style={{ fontSize: 13, color: '#555' }}>B.S. Computer Science & Engineering</p>
          <p style={{ fontSize: 13, color: '#555' }}>Minor: Applied Mathematics</p>
          <p style={{ fontSize: 13, marginTop: 4 }}>
            <strong>GPA:</strong> 3.6 · Class of 2028
          </p>
          <p style={{ fontSize: 11, color: '#888', marginTop: 6 }}>
            Algorithms · ML · AI · Networks · OS · Linear Algebra
          </p>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Write ZoneExperience**

```jsx
// src/components/zones/ZoneExperience.jsx
import Teammate from '../Teammate';

const experiences = [
  {
    jerseyNumber: '22',
    company: 'Meta',
    role: 'SWE Intern · C#, Unity',
    dates: 'Jun – Jul 2022',
    bullets: ['VR shooting game in Unity for Meta Quest', 'Physics-based hand gesture interactions'],
    color: '#1877F2',
    offsetX: '210vw',
  },
  {
    jerseyNumber: '25',
    company: 'HFSV',
    role: 'Data Engineering Intern',
    dates: 'Jun – Aug 2025',
    bullets: ['Cut manual data entry 60% via Salesforce ETL', '23 executive dashboards for board stakeholders'],
    color: '#27ae60',
    offsetX: '240vw',
  },
  {
    jerseyNumber: '25b',
    company: 'Wave',
    role: 'Lead Backend Engineer',
    dates: 'Oct 2025 – Present',
    bullets: ['150+ DAU, 10K+ daily requests', '85% feed latency reduction (400ms → 60ms)', 'Personalized feed ranking model'],
    color: '#8e44ad',
    offsetX: '270vw',
  },
  {
    jerseyNumber: '26',
    company: 'IBM',
    role: 'SWE Intern · ML/AI',
    dates: 'Jun – Sep 2026',
    bullets: ['Self-diagnostic pipeline for watsonx Orchestrate', 'Automated failover across orchestration layers'],
    color: '#1a1a2e',
    offsetX: '300vw',
  },
];

export default function ZoneExperience() {
  return (
    <>
      {experiences.map((exp) => (
        <Teammate key={exp.company} {...exp} />
      ))}
    </>
  );
}
```

- [ ] **Step 4: Write ZoneProjects**

```jsx
// src/components/zones/ZoneProjects.jsx
import ProjectBanner from '../ProjectBanner';

const projects = [
  {
    name: 'Catch',
    emoji: '🏆',
    award: '1st Place — AWS × INRIX Hackathon',
    bullets: ['YOLOv8 real-time fall detection at 30+ FPS', 'AWS event-driven pipeline + Twilio alerts', '3-stage fall confirmation state machine'],
    offsetX: '360vw',
    offsetTop: '12%',
  },
  {
    name: 'Penguin',
    emoji: '🐧',
    award: '1st Place — SCU ACM × AI Hack-a-Stack',
    bullets: ['AI agent in iMessage via BlueBubbles + AppleScript', '5-tier LLM routing (1.5B → 14B models)', '~65% queries routed to sub-2B models'],
    offsetX: '400vw',
    offsetTop: '10%',
  },
  {
    name: 'SightLine',
    emoji: '👁️',
    award: 'Real-Time Vision Assistant for Blind Users',
    bullets: ['<2s audio descriptions from Meta Ray-Ban frames', '60% API cost reduction via semantic hashing', 'Hot-swappable LLaVA / Gemini Flash vision layer'],
    offsetX: '440vw',
    offsetTop: '14%',
  },
];

export default function ZoneProjects() {
  return (
    <>
      {projects.map((p) => (
        <ProjectBanner key={p.name} {...p} />
      ))}
      {/* GitHub link */}
      <div style={{ position: 'absolute', left: '480vw', top: '18%', zIndex: 55 }}>
        <a
          href="https://github.com/michaelt244"
          target="_blank"
          rel="noreferrer"
          className="info-card"
          style={{ display: 'block', textAlign: 'center', textDecoration: 'none', color: '#8C1515', fontWeight: 700 }}
        >
          + More on GitHub →
        </a>
      </div>
    </>
  );
}
```

- [ ] **Step 5: Write ZoneLeadership**

```jsx
// src/components/zones/ZoneLeadership.jsx
const banners = [
  { org: 'MLT Fellow', detail: 'Management Leadership for Tomorrow · Jan 2026–Present', color: '#8C1515' },
  { org: 'ColorStack', detail: 'Member · Santa Clara University Chapter', color: '#2c3e50' },
];

export default function ZoneLeadership() {
  return (
    <div style={{ position: 'absolute', left: '498vw', bottom: '45%', zIndex: 55, display: 'flex', flexDirection: 'column', gap: 16 }}>
      {banners.map((b) => (
        <div
          key={b.org}
          style={{
            background: b.color,
            color: 'white',
            padding: '10px 20px',
            borderRadius: 8,
            fontWeight: 700,
            fontSize: 14,
            boxShadow: '3px 3px 0 rgba(0,0,0,0.3)',
          }}
        >
          {b.org}
          <span style={{ display: 'block', fontSize: 11, fontWeight: 400, marginTop: 3, opacity: 0.85 }}>
            {b.detail}
          </span>
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 6: Write ZoneGoal**

```jsx
// src/components/zones/ZoneGoal.jsx
import { GOALPOST_SVG } from '../../assets/placeholders';

export default function ZoneGoal() {
  return (
    <>
      {/* Goalpost */}
      <img
        src={GOALPOST_SVG}
        alt="Goal"
        style={{
          position: 'absolute',
          right: '2vw',
          bottom: '38%',
          zIndex: 48,
          width: 200,
          height: 300,
        }}
      />
      {/* Contact card */}
      <div style={{ position: 'absolute', left: '520vw', bottom: '50%', zIndex: 55 }}>
        <div className="info-card" style={{ textAlign: 'center', padding: '20px 28px' }}>
          <p className="scene-title" style={{ fontSize: 22 }}>Summer 2027</p>
          <p style={{ fontSize: 14, color: '#555', marginTop: 4 }}>
            Open to SWE & ML Internships
          </p>
          <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <a href="mailto:mtiburcio@scu.edu" style={{ color: '#8C1515', fontWeight: 600, fontSize: 13 }}>
              mtiburcio@scu.edu
            </a>
            <a href="https://linkedin.com/in/michael-tiburcio" target="_blank" rel="noreferrer"
              style={{ color: '#8C1515', fontWeight: 600, fontSize: 13 }}>LinkedIn</a>
            <a href="https://github.com/michaelt244" target="_blank" rel="noreferrer"
              style={{ color: '#8C1515', fontWeight: 600, fontSize: 13 }}>GitHub</a>
          </div>
        </div>
      </div>
    </>
  );
}
```

- [ ] **Step 7: Commit**

```bash
git add src/components/zones/
git commit -m "feat: add all six zone components"
```

---

## Task 9: Scene and ForegroundLayer — wire everything together

**Files:**
- Create: `src/components/layers/ForegroundLayer.jsx`
- Create: `src/components/Scene.jsx`

- [ ] **Step 1: Write ForegroundLayer**

```jsx
// src/components/layers/ForegroundLayer.jsx
import Character from '../Character';
import ZoneExperience from '../zones/ZoneExperience';
import ZoneProjects from '../zones/ZoneProjects';
import ZoneLeadership from '../zones/ZoneLeadership';

export default function ForegroundLayer() {
  return (
    <div className="absolute inset-0 z-40" style={{ width: '600vw' }}>
      <Character />
      <ZoneExperience />
      <ZoneProjects />
      <ZoneLeadership />
    </div>
  );
}
```

- [ ] **Step 2: Write Scene**

```jsx
// src/components/Scene.jsx
import { useHorizontalScroll } from '../hooks/useHorizontalScroll';
import SkyLayer from './layers/SkyLayer';
import CrowdLayer from './layers/CrowdLayer';
import FieldLayer from './layers/FieldLayer';
import ForegroundLayer from './layers/ForegroundLayer';
import ZoneHero from './zones/ZoneHero';
import ZoneEducation from './zones/ZoneEducation';
import ZoneGoal from './zones/ZoneGoal';

export default function Scene() {
  const { containerRef, trackRef } = useHorizontalScroll(6);

  return (
    /* Outer container — height drives scroll distance */
    <div ref={containerRef} style={{ height: '600vh', position: 'relative' }}>
      {/* Pinned viewport */}
      <div
        style={{
          position: 'sticky',
          top: 0,
          height: '100vh',
          overflow: 'hidden',
        }}
      >
        {/* Horizontal track — moves left as user scrolls down */}
        <div
          ref={trackRef}
          style={{
            display: 'flex',
            width: '600vw',
            height: '100%',
            position: 'relative',
          }}
        >
          {/* Parallax layers (absolutely positioned, full width) */}
          <SkyLayer />
          <CrowdLayer />
          <FieldLayer />
          <ForegroundLayer />

          {/* Zone overlays (positioned absolutely within the track) */}
          <ZoneHero />
          <ZoneEducation />
          <ZoneGoal />
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/Scene.jsx src/components/layers/ForegroundLayer.jsx
git commit -m "feat: wire Scene with all layers and zones"
```

---

## Task 10: App entry point and final integration

**Files:**
- Modify: `src/App.jsx`
- Modify: `src/main.jsx` (ensure index.css imported)

- [ ] **Step 1: Update App.jsx**

```jsx
// src/App.jsx
import Scene from './components/Scene';
import './index.css';

export default function App() {
  return (
    <main>
      <Scene />
    </main>
  );
}
```

- [ ] **Step 2: Ensure main.jsx imports index.css**

```jsx
// src/main.jsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

- [ ] **Step 3: Run dev server and verify**

```bash
npm run dev
```

Open `http://localhost:5173` — you should see:
- Sky gradient background with clouds
- Green soccer field with white lines at bottom
- Character at left with SCU jersey and ball
- Scrolling down moves the scene rightward through all 6 zones
- Hovering teammates shows info cards
- Hovering project power-ups shows project cards
- Goalpost visible at the far right

- [ ] **Step 4: Final commit**

```bash
git add src/App.jsx src/main.jsx
git commit -m "feat: complete soccer parallax personal website v1"
```

---

## Verification Checklist

- [ ] `npm run dev` — no console errors
- [ ] Horizontal scroll travels through all 6 zones (Hero → Education → Experience → Projects → Leadership → Goal)
- [ ] Character walks with bob animation
- [ ] Teammate hover cards display correct company/role/dates
- [ ] Project power-up hover cards display correct details
- [ ] All social links (GitHub, LinkedIn, email) are correct
- [ ] `npm run build` — builds without errors
- [ ] Deploy: `npx vercel --prod` from project root

---

## Asset Replacement (Post-MVP)

Once the skeleton is working, replace SVG placeholders with real illustrated assets:

1. **Character**: Prompt Midjourney with `"paper cut layered illustration, brown-skinned young male soccer player in cardinal red #8C1515 SCU uniform, number 10, walking pose, warm earthy tones, storybook style, transparent background, PNG"`
2. **Teammates**: Same style, different jersey numbers/colors per company
3. **Field/Sky/Crowd**: `"paper cut soccer stadium panorama background, layered parallax, warm tones, storybook illustration, wide aspect ratio"`
4. Export each element as separate transparent PNG → drop into `src/assets/`
5. Update imports in each component from `placeholders.js` to the real PNG paths
