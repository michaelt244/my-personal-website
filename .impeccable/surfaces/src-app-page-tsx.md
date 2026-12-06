---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: []
---

Scope: the single page (src/app/page.tsx), Experience mode. Audience: recruiters/engineers hiring backend/infra interns; one-minute visit; action = open resume, GitHub, LinkedIn, or copy email. Proof = resume facts in src/data/portfolio.ts; scenes are illustrative animations labelled as such.

## Direction contract

THESIS: Each project is a small isometric yard where its system visibly runs: requests, frames and alerts travel like trucks between labelled buildings. Refuses the category's bento hero over a card grid.

OWN-WORLD: Cool fog ground (#EEF1F4) on a faint isometric dot lattice; navy ink (#14213D) for type, lines and block edges; white blocks with two shaded side faces; one teal signal (#5CC8B8 fill, deep teal for text) reserved for moving traffic, the active state, and the block carrying the measured result; orange (#E8693F) reserved for the alert path only (Catch falls, SightLine hazards). No cards, pills or gradients; structure comes from hairlines and the ground plane. Barlow Semi Condensed tracked caps for building labels, Barlow for text; monospace appears only in walkthrough code excerpts. Dark theme is the same yard at night.

STORY: In five seconds the visitor knows: Michael Tiburcio, software engineer at Zoox, backend and infra, ships measured systems. They watch Wave's backend run (feed 400ms to 60ms), flip through projects, scan the route from Meta 2022 to Zoox now, and open the resume, GitHub or email.

FIRST VIEWPORT: Name at display scale top left with positioning line and Zoox status; actions row (Resume primary, GitHub, LinkedIn, copy email) beside it. Below, a full-width stage about 60% of the viewport: the selected project's isometric scene (Wave first) on the left two-thirds, its facts (title, what it does, one measured number, stack, links) on the right third, project switcher directly above the stage (moved up from below it so all five projects show in the first viewport) with arrow-key support.

FORM: Isometric Systems Yard, first on my grounded list (chosen as IMPECCABLE'S PICK); seed:d1deae515fb756dd. Signature interaction: switching projects clears the old yard and raises the new one's blocks before traffic starts. Motion grammar: steady conveyor-speed traffic, ease-out rises, nothing bounces; traffic pauses offscreen and becomes captioned stills under reduced motion.

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

Unresolved: scenes are SVG built in code (no 3D models, no rasters); resume.pdf still missing.
