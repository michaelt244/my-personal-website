# Portfolio Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A single-page Next.js portfolio for Michael Tiburcio with a bento hero, experience list, a "flip through" projects carousel, honors & stack, and a contact banner.

**Architecture:** Static App Router page composed of section components; all content in one typed data module; pure helpers (carousel index, clipboard) unit-tested with Vitest; visuals verified in Chrome.

**Tech Stack:** Next.js (latest, App Router) · TypeScript · Tailwind · shadcn/ui (+ React Bits registry) · next-themes · motion · lucide-react · next/font · Vitest. Node 22.

**Spec:** `docs/superpowers/specs/2026-12-04-portfolio-design.md`

## Global Constraints
- Node 22 (`.nvmrc` = `22`); run every command with Node 22 on PATH.
- Colors — light: bg `#F8F7F4`, card `#FFFFFF`, border `#E6E4DD`, text `#141413`, muted `#5C5B57`; dark: bg `#0D0E11`, surface `#15171C`, border `#262932`, text `#F3F4F6`. Accents: emerald `#10B981`, cobalt `#2563EB`, amber `#D97706` (pill bg `#FEF3C7` light / `#78350F` at 30% dark).
- Fonts: Plus Jakarta Sans (display, tracking `-0.03em`), Instrument Serif italic (accents), Inter (body), JetBrains Mono (meta).
- Content must match the spec's Content section (resume is source of truth). No phone number.
- Motion respects `prefers-reduced-motion`. No typing effects, blobs, particles, skill bars.
- Nothing copied from Rori's site beyond the carousel layout idea.
- Check current Next.js / motion / next-themes APIs with Context7 before writing code that uses them.

## Review Focus
1. First load with OS in dark mode → no light flash, no hydration warning in console.
2. Clipboard unavailable or denied → button still gives the email (fallback text/mailto), never a silent no-op.
3. 320px-wide phone → no horizontal scroll from long pills, titles or the carousel.
4. ←/→ keys move the carousel only when it has focus; they never hijack page scrolling elsewhere.
5. Project with no `media` → tinted placeholder renders; with `media` image/video → it renders at 16:9 without layout shift.

---

### Task 1: Scaffold project

**Files:** Create: project root via `create-next-app`, `.nvmrc`, `components.json`, `vitest.config.ts`

**Interfaces:** Produces: `npm run build`, `npm run lint`, `npm test` scripts; `@/*` alias → `src/*`; shadcn `cn()` in `src/lib/utils.ts`.

- [ ] **Step 1:** In `~/michael-portfolio` (keep existing `docs/`), run `create-next-app` with TypeScript, Tailwind, ESLint, App Router, `src/` dir, `@/*` alias. `git init` if not already a repo.
- [ ] **Step 2:** `npx shadcn@latest init`; add React Bits under `registries` in `components.json` (URL per React Bits docs); confirm with shadcn MCP `search_items_in_registries` on `@react-bits`.
- [ ] **Step 3:** Install `next-themes motion lucide-react` and dev `vitest`; add `"test": "vitest run"`; write `.nvmrc`.
- [ ] **Step 4:** Verify: `npm run build && npm run lint && npm test -- --passWithNoTests` all exit 0.
- [ ] **Step 5:** Commit `chore: scaffold Next.js portfolio`.

### Task 2: Portfolio data

**Files:** Create: `src/data/portfolio.ts`, `src/data/portfolio.test.ts`

**Interfaces:** Produces:
```ts
type Link = { label: string; href: string };
type Media = { type: 'image' | 'video'; src: string; alt: string };
type Experience = { company: string; role: string; location: string; dates: string; current?: boolean;
  summary: string; tags: string[]; monogram: string; color: string };
type Project = { id: string; title: string; category: string; tagline: string; description: string;
  badge: { label: string; kind: 'award' | 'metric' }; stack: string[]; links: Link[];
  tint: 'indigo' | 'amber' | 'teal' | 'coral' | 'slate'; media?: Media };
export const profile: { name; email; github; linkedin; resume: '/resume.pdf'; status; bio; stats: {value,label}[]; interests: string[] };
export const experience: Experience[]; export const projects: Project[];
export const honors: { title: string; detail: string; medal?: 'gold' | 'bronze' }[];
export const clubs: string[]; export const skills: { group: string; items: string[] }[];
```

- [ ] **Step 1: Failing test** `portfolio.test.ts`:
  - `experience.map(e => e.company)` equals `['Zoox','IBM','Wave','Hispanic Foundation of Silicon Valley','NASA Ames Research Center','Meta']`; only Zoox has `current: true`.
  - `projects.map(p => p.id)` equals `['sightline','catch','penguin','wave','bobathon']`; ids unique; every link href starts with `https://`.
  - Wave text mentions `120` and not `150`; no field anywhere contains `650-921`.
  - `skills` items are a subset of the resume Technical Skills list (inline the list in the test).
- [ ] **Step 2:** `npm test` → FAIL (module missing).
- [ ] **Step 3:** Write the data from the spec's Content section.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** Commit `feat: portfolio content data`.

### Task 3: Theme, fonts, layout, Navbar

**Files:** Create: `src/components/ThemeProvider.tsx`, `src/components/ThemeToggle.tsx`, `src/components/Navbar.tsx`; Modify: `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx`

**Interfaces:** Consumes `profile`. Produces CSS vars `--bg --card --border --fg --muted --emerald --cobalt --amber` and font vars `--font-display --font-serif --font-sans --font-mono`, usable as Tailwind colors/fonts; section ids `about experience projects contact`.

- [ ] **Step 1:** `ThemeProvider` wraps next-themes (`attribute="class"`, `defaultTheme="light"`, `enableSystem`); `<html suppressHydrationWarning>`. Toggle renders a neutral placeholder until mounted.
- [ ] **Step 2:** Navbar: centered floating pill, `backdrop-blur-md`, `michael.` left, anchor links center (hidden below `md`, replaced by compact menu), Resume pill + toggle right. `scroll-behavior: smooth` (disabled under reduced motion).
- [ ] **Step 3:** Verify: `npm run build` passes; in Chrome, toggle switches theme, reload in dark keeps dark with no flash, console has no hydration warning (Review Focus 1).
- [ ] **Step 4:** Commit `feat: theme system and navbar`.

### Task 4: Bento hero + copy email

**Files:** Create: `src/lib/copy.ts`, `src/lib/copy.test.ts`, `src/components/CopyEmailButton.tsx`, `src/components/BentoHero.tsx`

**Interfaces:** Produces `copyText(text: string, clipboard?: Pick<Clipboard,'writeText'>): Promise<boolean>` and `<CopyEmailButton variant?: 'icon' | 'full' />`.

- [ ] **Step 1: Failing tests:** `copyText` returns `true` when `writeText` resolves; `false` when it rejects; `false` when clipboard is `undefined`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement `copyText`; button shows "Copied to clipboard!" for 2s on `true`, and on `false` reveals the email as selectable text + opens `mailto:` (Review Focus 2). `aria-live="polite"` on the status.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5:** BentoHero: 12-col grid on `lg` (bio card span 8; right stack span 4: Zoox "Currently" emerald card, stats grid, interests + live SF clock via `Intl.DateTimeFormat` with `timeZone: 'America/Los_Angeles'`, rendered client-side only); single column below `lg`. Headline with one Instrument Serif italic accent. Staggered fade-up.
- [ ] **Step 6:** Verify build; Chrome check at 1440 and 375 widths.
- [ ] **Step 7:** Commit `feat: bento hero with copy-email`.

### Task 5: Experience

**Files:** Create: `src/components/Experience.tsx`

- [ ] **Step 1:** List rows: colored monogram badge, company — role, right-aligned mono dates (stack under title below `sm`), summary, mono tag pills; hover/focus-within highlights the row. Zoox row shows an emerald "now" dot.
- [ ] **Step 2:** Verify build; Chrome check at 375 for wrapping.
- [ ] **Step 3:** Commit `feat: experience section`.

### Task 6: Projects carousel

**Files:** Create: `src/lib/carousel.ts`, `src/lib/carousel.test.ts`, `src/components/ProjectMedia.tsx`, `src/components/Projects.tsx`

**Interfaces:** Produces `wrapIndex(i: number, n: number): number`. Slides = `projects` + a final "More on GitHub" slide (`n = projects.length + 1`).

- [ ] **Step 1: Failing tests:** `wrapIndex(-1, 6) === 5`, `wrapIndex(6, 6) === 0`, `wrapIndex(2, 6) === 2`.
- [ ] **Step 2:** `npm test` → FAIL; implement; → PASS.
- [ ] **Step 3:** `ProjectMedia`: 16:9 box (`aspect-video`), tinted gradient per `tint` with a terminal/geometric placeholder motif; renders `<img>`/`<video muted loop playsInline autoPlay>` when `media` is set (Review Focus 5). Badge overlaid top corner (amber pill for awards, cobalt for metrics).
- [ ] **Step 4:** `Projects` on `lg+`: media frame left with prev/next buttons and progress bar, info card right (index `01 / 06`, category, title, serif tagline, description, stack, links with external-arrow icons), chip row below with motion `layoutId` highlight; region is focusable with `aria-roledescription="carousel"` and handles ←/→ only on its own keydown (Review Focus 4); slide change animates with crossfade (instant under reduced motion). Below `lg`: stacked cards, same content, no carousel controls.
- [ ] **Step 5:** Verify build; in Chrome click arrows, chips and keys; check 320px width for overflow (Review Focus 3).
- [ ] **Step 6:** Commit `feat: projects carousel`.

### Task 7: Honors & stack, footer

**Files:** Create: `src/components/HonorsAndStack.tsx`, `src/components/Footer.tsx`

- [ ] **Step 1:** Two columns on `md+` (stacked below): honors list with gold/bronze medal accents + clubs line; skills as grouped mono pills.
- [ ] **Step 2:** Footer (`id="contact"`): tinted banner, headline `Let's talk systems, vision, or cool tech.`, subtext `Always down to chat—reach out anytime.`, `<CopyEmailButton variant="full" />`, LinkedIn & GitHub buttons; `© 2026 Michael Tiburcio` line.
- [ ] **Step 3:** Verify build; commit `feat: honors, stack and footer`.

### Task 8: Full verification

- [ ] **Step 1:** `npm run build && npm run lint && npm test` → all exit 0, no warnings about hydration.
- [ ] **Step 2:** `npm run dev`; in Chrome at 1440, 768, 375, 320 widths in light and dark: screenshot each, run `document.documentElement.scrollWidth <= innerWidth` → `true`.
- [ ] **Step 3:** Tab through the page: every link/button reachable with visible focus ring.
- [ ] **Step 4:** Fix anything found; commit `chore: verification fixes`.
