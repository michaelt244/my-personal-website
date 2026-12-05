# Michael Tiburcio — Portfolio Site Design

Date: 2026-12-04 · Status: awaiting approval

## Why
Replace the soccer storybook site with a page a recruiter can take in within a minute:
where Michael has been (Zoox, IBM, Wave, HFSV, NASA Ames, Meta) and what he has built.
It should feel designed and colorful, not a plain resume and not an "AI template".

## Goals
- Fast single page: hero → experience → projects → honors & stack → contact.
- Projects are the memorable part: a "flip through" carousel (layout inspired by Rori's site).
- Every bit of content lives in one typed file, `src/data/portfolio.ts`, so dates, bullets
  and demo images/videos are a 30-second edit.
- Light mode default + dark mode, no theme flash or hydration mismatch.
- Fully responsive, no horizontal overflow, keyboard-accessible, good contrast.

## Non-goals / anti-goals
- No painted scenery, character art, or anything copied from Rori's site (art, copy, look).
- No typing effects, floating blobs, particles, skill bars, fake blog.
- No deployment in this pass (Vercel later).
- Fails if it reads as a generic neon-purple template, or if content contradicts the resume.

## Approaches considered
- **A. Minimal page + carousel projects (chosen, by Michael).** Clean structure from the spec,
  with color from tinted project canvases and accent system ("A with some B").
- B. Fully illustrated scenes — most personality, but needs original art and is heavy (the
  soccer site's problem).
- C. Spec's 2-column filterable card grid — simplest, least memorable; filters add little
  with 5 projects.

## Decided (by Michael)
- Look: spec "Designed Editorial + Intentional Color" palette, type and motion rules.
- Resume (Dec 2026) is the source of truth for all content.
- Include Meta and NASA Ames (details from his older resumes).
- New folder `~/michael-portfolio`, own git repo; soccer site untouched.
- Use the shadcn MCP / registries (incl. React Bits) for components.

## Stack (my calls)
Next.js (App Router, latest) + TypeScript + Tailwind + shadcn/ui, `next-themes` for the
theme provider, `motion` (framer-motion) for animation, `lucide-react` icons, `next/font`
(Plus Jakarta Sans display, Instrument Serif italic accents, Inter body, JetBrains Mono meta).
React Bits added as a shadcn registry; use at most one or two restrained pieces if they fit.
Node 22 (pinned in `.nvmrc`). Docs checked via Context7 before writing code.

## Page
```
        ( michael.   About Experience Projects Contact   [Resume] ◐ )   floating glass pill
┌──────────────────────────────────────┬─────────────────────┐
│ ● SWE @ Zoox · SF Bay Area           │ CURRENTLY  Zoox     │  bento hero, max-w-5xl
│ Hi, I'm Michael Tiburcio.            ├─────────────────────┤
│ bio…                                 │ 3× podiums 10K/day  │
│ [View Projects] [Resume] gh in ✉     ├─────────────────────┤
│                                      │ interests · SF time │
└──────────────────────────────────────┴─────────────────────┘
Experience: monogram · Company — Role ............ Nov 2026 – Present
Projects:
┌─────────────────────────────────┐ ┌──────────────┐
│ ← tinted 16:9 media canvas    → │ │ 01 AI&VISION │
│   (placeholder or img/video)    │ │ SightLine    │
│  ▬▬▬▬ progress                  │ │ tagline/desc │
└─────────────────────────────────┘ │ stack · gh → │
 [SightLine][Catch][Penguin][Wave][Bobathon][More on GitHub ↗]
Honors (amber medals) | Core stack (pill groups)
Reach-out banner: "Let's talk systems, vision, or cool tech." [copy email] in gh
```
- Carousel (lg+): arrows, chip row, ←/→ keys, progress bar, no autoplay. Final slide
  "More on GitHub". Below lg: same cards stacked vertically (media on top).
- Motion: staggered fade-up on load, chip shared-layout highlight, card lift + tinted border
  glow on hover; all respect `prefers-reduced-motion`.

## Content (from resume)
Hero bio: CSE junior at SCU (Applied Math minor), currently building map release testing
and release gating tools at Zoox; previously IBM, Wave, HFSV, NASA Ames, Meta.
Stats: `3×` hackathon podiums · `10K` requests/day (Wave) · `SCU '28` CSE + Math.

Experience (reverse chronological, each with 1–2 sentence summary + tags):
1. Zoox — Software Engineer (Student Contract), Nov 2026 – Present — test selection saving
   2–3 hrs of sim testing per map release; release gating that groups failed sims, saving
   1 hr/release. `Python` `Test Automation` `CI/CD` `Simulation`
2. IBM — Software Development Intern, Jun – Sep 2026 — CI/CD observability dashboard across
   20+ repos shipped company-wide; CI failure diagnosis agent (73% fewer hallucinations).
   `Python` `ArgoCD` `CI/CD` `RAG`
3. Wave — Co-founder & Lead Software Engineer, Oct 2025 – Sep 2026 — rebuilt Firebase MVP
   into FastAPI/Postgres/Redis; 120 daily users, 10K req/day; feed 400ms → 60ms.
   `FastAPI` `PostgreSQL` `Redis` `Docker`
4. Hispanic Foundation of Silicon Valley — Data Engineering Intern, Jun – Aug 2025 — ETL on
   Salesforce APIs cut manual entry 60%; 23 executive dashboards. `Python` `Salesforce`
5. NASA Ames Research Center — Data Science Intern (CAD Design), Jun – Jul 2023 — parametric
   VTOL propeller prototypes + aerodynamic simulation with aeromechanics engineers.
   `CAD` `Simulation`
6. Meta — Software Engineering Intern, Jun – Jul 2022 — Meta Quest VR prototype with
   physics-based hand interactions. `C#` `Unity`

Projects (tint · badge):
1. SightLine (AI & Vision, indigo, `<2s latency`) — Meta Ray-Ban frames → spoken scene
   descriptions; hazard alerts jump the queue; 60% fewer vision calls. github.com/michaelt244/sightline
2. Catch (AI & Vision, amber, `🥇 1st · AWS × INRIX`) — 30+ FPS fall detection, <2s alerts,
   Twilio calls + Gemini reports. github.com/michaelt244/catch
3. Penguin (Backend & AI, teal, `🥇 1st · SCU Hack-a-Stack`) — AI agent in iMessage group
   chats; 5-tier LLM routing sends 65% of queries to sub-2B models. github.com/michaelt244/penguin
4. Wave (Backend & Systems, coral, `10K req/day`) — no public repo link unless provided.
5. IBM Bobathon (AI & Backend, slate, `🥉 3rd / 158`) — MCP knowledge base serving 40% of
   repeat questions from cache.

Honors: 1st AWS × INRIX (38+ teams) · 1st SCU ACM × AI Hack-a-Stack · 3rd/158 IBM Bobathon ·
MLT Career Prep Fellow · LITSI Scholar. Clubs line: ColorStack, SHPE, ACM, BroncoRacing.
Stack: resume's Technical Skills only (Languages / Web & Infra / ML & AI).
Contact: email mtiburcio@scu.edu (click-to-copy), LinkedIn, GitHub. Phone not shown.

## Left to the builder
- Placeholder visuals per project (terminal/geometric motifs) until real media is added;
  `media?: { type: 'image' | 'video'; src: string }` in the data file.
- Resume: served from `public/resume.pdf`; Michael drops in the current PDF (several
  versions in Downloads; not guessing which).
- Verify: `npm run build` + lint clean, then Chrome screenshots at desktop and mobile widths
  in light and dark, checking for overflow.
