# Portfolio depth: logos, Dart project, design notes, "in the world" scenes

Date: 2026-12-05 · Branch: `feat/isometric-redesign` · Decided with Michael (answers 2026-12-05)

## Why
Gemini's walkthroughs (reviewed and corrected in 9a10d1a) show *how* each system runs. Michael
wants three more things: recognisable employers, more of his real work, and proof that he
thinks about systems, not just builds them.

## Decisions (Michael)
- Build all four: experience logos, Dart project + "More projects" list, "How I think" notes,
  "In the world" scenes.
- Logos: one-colour (navy ink) marks from Simple Icons (CC0) where they exist; the isometric
  block marker stays for any company Simple Icons lacks. No logo files from Michael.
- Wave's links and story come later; leave Wave's world view out until then.

## What gets built
1. **Experience logos.** A small navy mark sits beside each company name on the road; the
   depot block stays as the road marker. The mark is decorative (`aria-hidden`), since the
   company name is already text.
2. **Dart Concurrency as project 6.** Source: `michaelt244/dart_concurrency` (CSEN 171, with a
   teammate). Facts come from `results/benchmark_apple-m3.txt` (M3, 8 cores = 4 performance
   + 4 efficiency): 16 files, 43 MB, 8M words. Compiled (`dart compile exe`): 1 core
   1,872 ms → 8 isolates 406 ms (4.61×), but ideal is 234 ms because the slowest isolate
   sets the pace (404 ms counting). Under `dart run` (JIT) 8 isolates (637 ms) were slower
   than 4 (573 ms). Every version gives the same counts. Java `RaceDemo`: two threads, no
   lock, lose up to 979,329 of 2,000,000 adds; the Dart isolate demo can't share the
   counter at all. *Why* the slowest isolate lags (efficiency cores?) is not stated in the
   repo, so the site shows the numbers, not a cause. The scene: a corpus block splits files
   by size across 8 isolate lanes into a combine step. Steps quote the repo @ 27e52f4.
3. **More projects.** A compact list under the stage: NetOrchestrator (cascade router for
   A10 Networks infrastructure queries) and Kinetiq (marketing app for local businesses), each
   with one line, stack and GitHub link. Both are hackathon builds per their READMEs. Keploy
   is left out (a fork with no PRs from Michael).
4. **"How I think" notes.** 2–3 design trade-offs per project in the facts column, under
   "Why it's built this way". Each one is drawn from the code and must be backed by it.
   Bobathon has no code, so it gets no notes. **Drafts: Michael to confirm wording.**
5. **"In the world" scenes.** A "System / In the world" switch above the stage for SightLine
   and Catch. Each is a looping isometric vignette with a simple pictogram person, captions
   synced to the loop, labelled as an illustration, and a captioned still frame under
   reduced motion.
   - SightLine: a person with a white cane walks to a curb; a car approaches; the glasses
     send the view up; "Car ahead. Stop." is spoken before the curb.
   - Catch: a person stands in a room under a wall camera, then falls; the detector box locks
     on; an alert travels to AWS; a phone rings and a report appears.
   Spoken text and room layout are illustrative; the facts (under 2 s, 30+ FPS) are real.

## Status (2026-12-05)
- Built: all five items above. Logos: Simple Icons has only Meta and NASA (IBM was removed
  from the library at IBM's request), so IBM, Zoox, HFSV and Wave keep the block marker.
- Worlds live in `src/components/yard/worlds.ts` (pure `frame(t)` timelines, tested) and
  `World.tsx` (renderer). The view switch reads "System / In the world".
- Worlds v2 (Michael asked for a real car, a better person and a real room): props drawn
  from faces in code (`WorldProp`/`Poly`), a hatchback with a sloped cabin, glass, wheels
  and headlights; a jointed figure posed in 3D (`figure.ts`) that walks, sweeps a white
  cane, wears the Ray-Ban glasses (per the SightLine README) and falls flat; a furnished
  living room for Catch (window, door, picture, sofa, side table and lamp, rug, the
  camera's view cone). Still no models or downloaded assets.
- Story format (Michael, 2026-12-05): each project reads like a short blog post in plain
  words: a one-line hook, what it does, "Why we built it", "How we built it", "What I
  learned", then the numbers and "Under the hood" for the curious. Depth is for interviews.
  Catch's why/team/learned and Wave's why come from Michael; Dart's from its README.
- Wave For You: the resume says a gradient-boosted model retrained weekly; no branch of the
  wave repo has one (the code rescores wave affinity weekly). The site says "rescored every
  week from likes, friends and joined waves", true to both. Flagged to Michael.
- 2026-12-06 (Michael): no metric strips or metric badges (numbers live on the resume);
  hackathon wins are a trophy beside the title; Dart is written in first person (teammate
  not named); "More projects" removed (GitHub link covers it); NASA and Meta sit under "In
  high school" (Meta = Meta Summer Academy); company logos in brand colour on white tiles
  (Meta, NASA from Simple Icons; Wave from its own app icon). IBM, Zoox and HFSV have no
  free logo yet and keep the block marker. Bobathon reframed per Michael: a VS Code
  extension checks saved IBM Bob conversations before Bob answers.
- Waiting on Michael: IBM/Zoox/HFSV logo files (OK to download?); SightLine and Penguin "What I learned";
  `public/resume.pdf`.

## Out of scope
Real 3D; logos for Zoox/HFSV/Wave; Wave's story (pending Michael).
