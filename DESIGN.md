# Design System — Isometric Systems Yard

This document defines the visual language, color tokens, typography, isometric geometry, motion grammar, and component rules for `michael-portfolio`.

## Thesis
Each project is an isometric systems yard where services are buildings, connections are dashed roads, and requests/frames/alerts are packets moving along them. The layout avoids generic bento heroes, card grids, drop-shadow boxes, and gradient pills; structure comes from `1px` hairlines (`--line`) and the ground plane (`--plate` over `--ground`).

## Color Tokens

Defined in `src/app/globals.css` across light (default) and `.dark` themes:

| Role | Token | Light | Dark | Usage |
| :--- | :--- | :--- | :--- | :--- |
| Ground | `--ground` | `#eef1f4` | `#0d1524` | Page background |
| Plate | `--plate` | `#f6f8fa` | `#111b2e` | Isometric ground plate, hover surface, code panel header |
| Primary ink | `--ink` | `#14213d` | `#e7ecf4` | Headings, body values, primary buttons |
| Secondary ink | `--ink-2` | `#48536a` | `#9da9be` | Captions, metadata, descriptions |
| Hairline | `--line` | `#cdd5df` | `#24324a` | `1px` structural borders, plate outline |
| Block edge | `--edge` | `#14213d` | `#7d92b4` | Isometric building outlines, label leader lines |
| Road & markings | `--road` / `--road-mark` | `#dfe5ec` / `#9aa7b8` | `#1a2640` / `#3e5172` | Yard lanes and dashed centerlines |
| Neutral block | `--block-top/left/right` | `#ffffff` / `#e3e8ef` / `#c9d2de` | `#22304b` / `#1a253c` / `#141d31` | Unhighlighted services |
| Signal (teal) | `--signal` / `--signal-ink` | `#5cc8b8` / `#17675c` | `#5cc8b8` / `#6fd6c6` | Moving traffic, active step state, block carrying the measured result |
| Alert (orange) | `--alert` | `#e8693f` | `#e8693f` | Alert path only (Catch falls, SightLine hazards) |

### Strict Color Rules
- **Teal (`--signal` / `--signal-ink`)**: Reserved exclusively for live traffic, the active tab/step state, and the building carrying the project's measured outcome.
- **Orange (`--alert`)**: Reserved exclusively for emergency/hazard alert paths (Catch fall triggers and SightLine hazard fast lanes).
- No gradients, decorative blobs, or category-colored card backgrounds.

## Typography
Loaded via `next/font/google` in `src/app/layout.tsx`:
- **Display & Building Labels**: `Barlow Semi Condensed` (`--font-barlow-sc`, weights 500/600). Headings (`h1`–`h3`) use tight leading (`0.92`–`1.0`) and `text-wrap: balance`. Building labels use `10px–11px` uppercase tracked caps (`tracking-[0.12em]`).
- **Body & Controls**: `Barlow` (`--font-barlow`, weights 400/500/600), with `tabular-nums` enabled globally for metrics.
- **Monospace**: System `font-mono` is reserved **exclusively** for walkthrough code excerpts (`<pre><code>` and its file/line heading) in `src/components/Stage.tsx`.

## Isometric Geometry (`src/lib/iso.ts`)
- World coordinates: `x` runs lower-right, `y` runs lower-left, `z` runs straight up (`TILE = 34`, 30° projection, `RISE = 0.82`).
- Blocks sort back-to-front by front-most corner depth (`x + w + y + d`) in `src/components/yard/Yard.tsx`.
- Labels are HTML overlays positioned via SVG `viewBox` percentages so typography stays sharp at any viewport size. `labelAt` (`"top"` default, `"left"`, or `"right"`) prevents label collisions around dense clusters.

## Stage, Flip Arrows & Walkthrough Mode (`src/components/Stage.tsx`)
- **Project Switcher**: Pure `role="tablist"` holding only the 5 project `<button role="tab">` items (`3×2` grid below `640px`, 5-column row at `sm:`+). `"All repos on GitHub"` sits outside `role="tablist"` alongside the `N / 5` hairline progress rule.
- **Overview Mode**:
  - Round `←` / `→` navy-hairline buttons (`rounded-full border-ink/25 bg-ground`) flank the yard canvas.
  - Measured results (`scene.readouts`) sit in the right-hand facts column directly beneath the tagline/award so key numbers are visible above the fold.
  - `"Walk me through it"` enters step mode.
- **Step Mode (`overview | steps(n)`)**:
  - Hides the overview flip arrows and resets when switching projects.
  - Step bar (`1..N`, `Prev`, `Next`, `Back to overview`) supports `ArrowLeft`, `ArrowRight`, and `Escape`.
  - Lights up focused blocks and the step's road in teal (or orange for hazard/fall alerts), dims all other blocks and roads to `40%` opacity, shows a top-left callout badge on the scene, an `aria-live="polite"` two-line caption, and (for Penguin, SightLine, and Catch) a SHA-pinned verbatim code excerpt with GitHub line links.

## Motion Grammar & Accessibility
- **Signature Switch**: Switching projects raises the new yard's blocks out of ground level (`0.02` → `h`) using ease-out (`[0.16, 1, 0.3, 1]`) before packet traffic fades in.
- **Traffic Loop**: Single `requestAnimationFrame` loop in `Yard.tsx` that pauses automatically when offscreen (`IntersectionObserver`) or when the tab is hidden (`visibilitychange`).
- **Reduced Motion**: `<MotionConfig reducedMotion="user">` + `usePrefersReducedMotion()` disables block rise and packet animation, rendering clean still diagrams in both overview and step modes.
- **Keyboard & Viewport**: Every interactive control uses `focusRing` (`src/lib/styles.ts`). Zero horizontal overflow down to `320px`.
