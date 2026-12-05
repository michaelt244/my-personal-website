# Project walkthroughs + yard fixes — plan

Date: 2026-12-04 · Status: awaiting Michael's approval · Branch: `feat/isometric-redesign`

## Why
Recruiters shouldn't have to read everything. Flipping projects should be obvious, and an
engineer who wants depth should be able to watch how each system actually works, step by step,
next to the real code that does it. Michael built every part of each project (his answer), so the
code panel is the proof.

## What the visitor sees

**Flip arrows (all projects).** Round ← / → buttons on the left and right edges of the scene,
drawn in the yard style (navy hairline square, not Rori's look). They switch projects, and so do
the existing tabs and the arrow keys. A thin progress rule under the tabs shows
"2 / 5".

**Overview (default, unchanged idea).** The live yard animation plays as it does now. The
project's measured numbers move into the facts column, just under the tagline, so one real
number is always visible in the first screen (reviewer fix 1).

**"Walk me through it" (new).** A button under the scene switches it into step mode:
- A step bar appears: `1 2 3 4 5` with Prev and Next buttons. ←/→ keys step through it while
  it has focus. The overview flip arrows are hidden while in step mode, and Esc or "Back to
  overview" leaves.
- On each step the active building(s) light up teal. Only that step's road carries traffic.
  Everything else dims to 40%, and a callout on the scene names what happens there.
- A two-line caption explains the step in plain words.
- A code panel shows a real excerpt (6–12 lines) from Michael's public repo for that step. It
  includes the file path and line numbers, links to that exact line on GitHub, and is pinned to
  the commit below so it never drifts. Monospace appears here only, because it is actual code.
  Wave and IBM Bobathon have no public code, so their steps show only the caption.
- Reduced motion: no traffic. Each step is a still image of the scene with its caption.

## The steps (facts from the resume + repos; please correct anything wrong)

**Wave** (no code panel)
1. Users' phones hit the FastAPI API (120 daily users, 10K requests/day).
2. Feed reads check Redis first.
3. Cache misses go to Postgres through indexed joins.
4. Result: feed latency 400 ms → 60 ms.
5. A For You feed retrained weekly: recommendation match rate +83% over chronological.

**Penguin** — repo `michaelt244/penguin` @ 7d690fa
1. An @mention in an iMessage group chat reaches a Mac running BlueBubbles, exposed through a
   Cloudflare tunnel. (code: from `backend/main.py`, picked at build time)
2. Cheap keyword rules try to name the intent first. (`backend/router.py` 122–133)
3. If no rule matches, a 1.5B Qwen classifier picks one of 5 intents. (`router.py` 134–150)
4. Each intent has its own model: casual on Qwen 1.5B, design on Qwen 7B, transcribe on
   Mistral 7B, cleanup on Gemma 9B, complex on Qwen 14B. (`router.py` 64–70, 174–179)
5. A too-short answer escalates to the 14B model. 65% of queries never leave the sub-2B
   path. (`router.py` 181–186)

**SightLine** — repo `michaelt244/sightline` @ 429387b
1. A frame arrives from the call every ~3 s; black or corrupt frames are dropped before any AI
   call. (`app/main.py` 82–84, `app/vision/vision.py` 39–48)
2. LLaVA on AMD describes the scene, and Gemini Flash takes over if it fails.
   (`app/services/vision_service.py` 36–61)
3. Descriptions that repeat the last one (>70% word overlap) aren't spoken again.
   (`app/main.py` 112–118, `vision.py` 55–63)
4. Hazard words (car, stairs, edge…) jump the speech queue. (`app/main.py` 149–161)
5. Speech reaches the wearer in under 2 s.

**Catch** — repo `michaelt244/catch` @ 1b4b9da (backend path)
1. Camera frames go through YOLOv8n-pose and ByteTrack at 30+ FPS, producing 17 keypoints per
   person. (`backend/simple_backend.py`, excerpt picked at build time)
2. A three-stage state machine runs: fast descent, then a horizontal torso, then stillness.
   (`simple_backend.py` 128–152)
3. A severity score from 1 to 10 suppresses sitting and leaning. (`simple_backend.py` 154–193)
4. A confirmed fall triggers a Twilio voice call and a Gemini Flash medical report in under
   2 s. (excerpt picked at build time)

**IBM Bobathon** (no code panel)
1. A developer asks a question in VS Code.
2. The MCP server checks its cache of repeat questions; 40% of repeats are answered there.
3. Everything else goes to the knowledge base.
4. Result: 3rd of 158 teams.

## Flags only Michael can settle
- **SightLine "60% fewer vision calls."** The public code skips black frames before the model
  and skips *repeated speech* after it, but I couldn't find a step that cuts 60% of vision
  calls. Keep the claim as is (it may come from a version not in the repo), reword it, or point
  me to the code?
- **The current SightLine scene puts "Dedupe" before the vision model.** The code does it after.
  I'll redraw it to match the steps above.
- **The current Penguin scene says "Tiers 1–2: sub-2B models."** The code has one sub-2B path
  (casual, Qwen 1.5B). I'll redraw it as 5 intents → 5 models.
- **Catch:** the repo also has an in-browser MediaPipe path. I'll show the backend YOLOv8 path
  only, to match the resume.

## Finish-review fixes folded in (reviewer said "fix")
1. Measured numbers move into the facts column (above).
2. Resume 404: blocked on `public/resume.pdf` from Michael.
3. Label collisions (Penguin, SightLine) go away with the redraws; recapture all scenes.
4. Mobile tabs: a 3×2 grid below 640px instead of a clipped scroll strip, so all five projects
   show.
5. Favicon: a navy-edged isometric block with a teal top (it's still the old emerald "m").
6. Caption contrast: drop the 80% opacity on the "Animated illustration" note.
7. Colour rules, written into the direction contract: teal = traffic, the active state, and
   the block that carries the measured result; orange = the alert path only (Catch falls,
   SightLine hazards).
8. "All repos on GitHub" moves out of the tab list, so the list holds only tabs.
9. Signature move: when a project changes, its blocks rise out of the ground (heights grow from
   0), then traffic starts, replacing today's fade.

## Build notes (my calls)
- Steps live in `scenes.ts` next to each scene: `steps: { focus: blockIds[], road?: index,
  title, body, code?: { repo, sha, path, lines, text } }`. Code text is copied verbatim at those
  lines and pinned to the SHA. A test checks every step's focus ids exist in its scene.
- Step mode is a small state machine inside `Stage` (`overview | steps(n)`); it resets on
  project change.
- Accessibility: the step bar is a labelled group, the caption is `aria-live="polite"`, and the
  code panel is a `<pre>` with a heading naming the file.
- Out of scope: real 3D; autoplaying the walkthrough; code for Wave/Bobathon.

## Order of work
1. Reviewer fixes 4–9 and the Penguin/SightLine redraws.
2. Flip arrows.
3. Step mode and data, for Penguin and SightLine first (the ones with the best code), then
   Catch, Wave and Bobathon.
4. Tests, captures at desktop/mobile/dark, then a re-review with the same reviewer and
   DESIGN.md.
