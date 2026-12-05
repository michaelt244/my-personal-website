# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Technical recruiters and engineers hiring for Summer 2027 software engineering internships, primarily **backend / infrastructure** roles. They arrive from a resume, LinkedIn, or an application link and give the site about a minute, often between other candidates. Their job: decide whether Michael is worth an interview and find the evidence to justify it (where he has worked, what he built, measured results, links to code and resume).

## Product Purpose
Michael Tiburcio's personal portfolio. It shows where he has been (Zoox, IBM, Wave, Hispanic Foundation of Silicon Valley, NASA Ames, Meta) and what he has built (SightLine, Catch, Penguin, Wave, IBM Bobathon) faster and more memorably than a PDF resume. Success: a recruiter leaves remembering that **he ships real systems**, sees measured outcomes, and clicks resume / GitHub / email.

## Positioning
A CSE student at Santa Clara (Applied Math minor, class of 2028) who already works on production systems: map release testing and release gating at Zoox, CI/CD observability and a CI failure diagnosis agent at IBM, and the entire backend of Wave (120 daily users, 10K requests/day, feed 400ms → 60ms). Every claim has a number behind it. Hackathon wins (two 1sts, 3rd of 158) show range, not the core pitch.

## Operating Context
Viewed on desktop between ATS tabs and on phones from LinkedIn. Shared as a link in applications and DMs, so link previews matter. Read quickly, top to bottom; projects get the longest look.

## Capabilities and Constraints
- Existing codebase: Next.js 16 (App Router) + TypeScript + Tailwind 4 + motion + next-themes, Node 22, Vitest. Single page.
- All content lives in `src/data/portfolio.ts`; the Dec 2026 resume is the source of truth. Never invent facts, numbers, or projects.
- Light and dark themes; light is the default.
- Must respect `prefers-reduced-motion`, be keyboard accessible, and have no horizontal scroll down to 320px.
- Project media (screenshots/GIFs/videos) can be added later per project via the data file.
- Not yet decided: deployment target and domain.

## Brand Commitments
- Name: Michael Tiburcio. Wordmark currently "michael." (not binding).
- Voice: direct, specific, numbers over adjectives, a little warm ("Always down to chat—reach out anytime.").
- Michael's binding visual asks: it must not look AI-generated; it should look professional and clean; projects should have **real, clean animations** — he cited animated isometric scenes (moving trucks in a logistics yard) and technical system diagrams (dotted grid, thin lines, letter-spaced mono labels) as what he likes. Rori's flip-through project carousel layout is liked (layout only; never copy her art or copy).

## Evidence on Hand
- Resume text (Dec 2026) and older-resume entries for NASA Ames and Meta — all encoded in `src/data/portfolio.ts`.
- GitHub repos: github.com/michaelt244/sightline, /catch, /penguin. Wave and Bobathon have no public links.
- Absent: project screenshots/videos, the resume PDF (`public/resume.pdf` must be supplied by Michael), headshot, logos. Do not fabricate any of these.

## Product Principles
1. Evidence first: every section should surface a measured result or a working artifact within a glance.
2. Show how it works: projects explain their system (inputs → mechanism → outcome), because the pitch is "ships real systems".
3. Fast path to action: resume, GitHub, LinkedIn, and email are reachable from anywhere.
4. Crafted, not templated: distinct, deliberate design — nothing that reads as a default AI layout.

## Accessibility & Inclusion
WCAG AA contrast in both themes, full keyboard navigation, reduced-motion alternatives for every animation, readable at 320px.
