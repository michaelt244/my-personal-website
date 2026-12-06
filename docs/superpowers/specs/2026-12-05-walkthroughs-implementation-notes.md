# Implementation Notes — Project Walkthroughs, Redraws & Reviewer Fixes

Date: 2026-12-05 · Branch: `feat/isometric-redesign` (uncommitted working tree)
Design spec: `docs/superpowers/specs/2026-12-04-project-walkthroughs-design.md`

---

## 1. Environment, GitHub Inspection & MCP Setup

- **Workspace & Node**: Built and verified directly in `~/michael-portfolio` using Node 22 (`.nvmrc` pins `22`; default shell `node` on this machine is `v18.20.8`, which fails on `node:util` `styleText` during `vitest run`).
- **MCP config (`~/.gemini/config/mcp_config.json`)**: Pre-cached `@playwright/mcp@latest` and configured `playwright` (with Node 22 on `PATH`) and `context7` (`https://mcp.context7.com/mcp`) for Antigravity sessions.
- **GitHub CLI verification (`gh` authenticated as `michaelt244`)**: Inspected `michaelt244/sightline`, `michaelt244/penguin`, `michaelt244/catch`, and private `michaelt244/wave` directly to verify architecture, commit SHAs, and exact line numbers.

---

## 2. Questions Answered from the GitHub Repos

### Q1. SightLine: Where does `"60% fewer vision calls"` come from in the code?
- **Answer**: Checked `main`, `testvoiceagent`, `testtemu`, `feature/screen-capture-coordinates`, and pre-refactor commit `536826d` (`server.py`, `vision.py`). None of the commits on GitHub contain a pre-model frame-diff skip; the repo currently drops dark/corrupt frames before inference (`is_black_frame` in `app/vision/vision.py:39-48`), skips overlapping frames while `_processing_lock` is busy (`app/main.py:79-80`), and skips repeated **spoken** descriptions after inference (`is_similar` with `>70%` word overlap in `app/main.py:112-119`).
- **Action taken**: Because `"60% fewer vision calls"` comes from your Dec 2026 resume (`src/data/portfolio.ts` and `PRODUCT.md`), it was kept as-is rather than inventing a new metric, while the SightLine scene and walkthrough were redrawn so `Dedupe` accurately sits **after** `Vision model`. (Update `src/data/portfolio.ts` and `src/components/yard/scenes.ts` if you ever want to reword `"60% fewer vision calls"`.)

### Q2. Penguin: How does the 5-intent router actually map to models?
- **Answer**: Confirmed in `michaelt244/penguin` @ `7d690fa` (`backend/router.py:64-70`):
  - `casual` → `Qwen/Qwen2.5-1.5B-Instruct` (**the only sub-2B worker**)
  - `design` → `Qwen/Qwen2.5-7B-Instruct`
  - `transcribe` → `mistralai/Mistral-7B-Instruct-v0.2`
  - `cleanup` → `google/gemma-2-9b-it`
  - `complex` → `Qwen/Qwen2.5-14B-Instruct`
- **Nuance noted**: `backend/router.py` (`route_message`) powers `POST /chat` and `POST /v1/chat/completions` in `backend/main.py`, while `backend/penguin.py` (`POST /webhook`) handles the BlueBubbles `@penguin` mention check, `action:` dispatch (Calendar/Gmail), and falls back to `WORKER_COMPLEX`. Step 1 quotes `backend/penguin.py:271-278` and steps 2–5 quote `backend/router.py` directly.

### Q3. Catch: Which backend code backs the YOLOv8 walkthrough steps?
- **Answer**: Confirmed in `michaelt244/catch` @ `1b4b9da` (`AWS-INRIX-Hack-Pack-2025/backend/simple_backend.py`):
  - Step 1: `self.model.track(..., tracker=self.tracker_cfg)` (`440-448`) for YOLOv8n-pose + ByteTrack at 30+ FPS.
  - Step 2: `analyze_temporal_pattern` (`131-152`) for the 3-stage state machine (`descending` → `horizontal` → `stillness`).
  - Step 3: `assess_severity_pose` (`181-193`) for sit/stand and leaning false-positive suppression.
  - Step 4: Verified emergency persistence (`650-666`) saving to AWS DynamoDB (after S3 frame upload) and launching `analyze_with_gemini` in a background thread. Note that Twilio appears in Catch's `README.md` architecture diagram rather than as an SDK call in `simple_backend.py` @ `1b4b9da`, so the step 4 caption reflects S3/DynamoDB/Gemini Flash in code alongside Twilio in the deployed AWS flow.

### Q4. Wave (private repo): Does the scene match the actual backend?
- **Answer**: Checked `michaelt244/wave` (kept private — no code linked or shown on the site). Confirmed `backend/app.py` runs **FastAPI** (an older README mentions Robyn, but the shipped backend is FastAPI) with Supabase/PostgreSQL, versioned Redis caching (`backend/src/services/redis_service.py`), partial indexes, cursor pagination, and tag-based affinity (`scripts/calculate_wave_affinity.py`). Matches the Wave scene and steps.

---

## 3. Summary of All Code & File Changes

### Modified Files
1. **`src/components/yard/scenes.ts`**
   - Added `StepCode` and `StepSpec` types and populated `steps` (`4–5` steps each) on `wave`, `penguin`, `sightline`, `catch`, and `bobathon`.
   - Added SHA-pinned verbatim GitHub code excerpts and line numbers for **Penguin** (`7d690fa`), **SightLine** (`429387b`), and **Catch** (`1b4b9da`); left **Wave** and **IBM Bobathon** without code panels.
   - **Redrew Penguin**: Replaced `"Tiers 1–2: sub-2B models"` with the 5 named intent blocks (`Casual`, `Design`, `Transcribe`, `Cleanup`, `Complex`) where only `Casual` (Qwen 1.5B · 65%) is teal (`signal`); set `Group chat` to `labelAt: "left"` and shortened `Mac relay` subtitle to `"BlueBubbles"` to eliminate label collisions.
   - **Redrew SightLine**: Moved `Dedupe` (`>70% overlap` → `Skipped`) **after** `Vision model` (`LLaVA · Gemini Flash`), added the orange hazard fast-lane road (`road 4`), and set `Glasses` to `labelAt: "left"` to prevent overlap with `Vision model`.
   - Split `roads` in `wave`, `catch`, and `bobathon` into per-hop segments so step mode highlights and drives traffic on one road at a time.

2. **`src/components/yard/Yard.tsx`**
   - Added `animateRise` prop + `motion/react` `animate()` effect so switching projects grows blocks out of ground level (`0.02` → `h` with `EASE_OUT` stagger) before traffic fades in, while keeping SSR and `prefers-reduced-motion` instant.
   - Fixed React ESLint `react-hooks/set-state-in-effect` by deriving `riseReady` cleanly from `!animateRise || reduce || riseFinished`.
   - Added `activeStep` support: dims unfocused blocks and inactive roads to `40%` opacity, lights active blocks in teal (or orange for hazard/fall steps), runs packets only on `step.road` (or hides traffic in step mode under reduced motion), and displays the `step.callout` badge in the top-left of the scene without colliding with building labels.

3. **`src/components/Stage.tsx`**
   - **Mobile tabs & pure tablist (Fixes 4 & 8)**: Changed `role="tablist"` to `grid grid-cols-3 sm:grid-cols-5` so all 5 projects render cleanly on phones without horizontal clipping, and moved `"All repos on GitHub"` out of `role="tablist"`.
   - **Progress rule & flip arrows**: Added the `N / 5` hairline progress indicator above the stage and round `←` / `→` navy-hairline flip buttons flanking the yard (hidden while in step mode).
   - **First-screen metrics & caption contrast (Fixes 1 & 6)**: Moved `scene.readouts` into the right-hand facts column directly below the tagline/award so key numbers appear above the fold, and removed `/80` opacity from `"Animated illustration; the figures are real results."`.
   - **Walkthrough UI**: Added `overview | steps(n)` state (resets on project change), `"Walk me through it"` trigger, step bar (`1..N`, `Prev`, `Next`, `Back to overview`, plus `ArrowLeft` / `ArrowRight` / `Escape` keyboard support), `aria-live="polite"` two-line caption, and the monospace `<pre><code>` panel with file/line header and SHA-pinned GitHub link.

4. **`src/data/portfolio.ts`**
   - Updated Penguin's description from `"sub-2B models"` to `"the sub-2B model"` to match the single sub-2B `casual` path.

5. **`src/app/icon.svg`**
   - Replaced the old green `"m"` favicon with a navy-edged (`#14213D`) isometric block with teal faces (`#5CC8B8`, `#45B0A0`, `#2F8F82`).

6. **`.impeccable/surfaces/src-app-page-tsx.md`**
   - Recorded the teal (`--signal` / `--signal-ink`), orange (`--alert`, alert path only), and monospace (walkthrough code only) rules in the direction contract.

7. **`src/components/yard/scenes.test.ts`**
   - Updated Penguin's traffic test for the single sub-2B `casual` path (`60–70%` share), added SightLine `Dedupe`-after-`Vision model` assertion, and added validation for every project's `steps` count (`4–5`), `focus` block IDs, `road` indices, and public-code rules.

### Added Files
- **`src/components/Stage.test.tsx`**: Verifies pure `role="tablist"` (5 tabs, no GitHub link inside), `"All repos on GitHub"` presence, `"1 / 5"` progress text, flip arrow labels, `"Walk me through it"`, and first-screen `"400 → 60 ms"` readout.
- **`DESIGN.md`**: Full design-system reference for the Isometric Systems Yard (color tokens, strict teal/orange rules, typography, isometric projection, stage/walkthrough behavior, motion grammar, and accessibility).
- **`docs/superpowers/specs/2026-12-05-walkthroughs-implementation-notes.md`**: This summary file.

---

## 4. Verification Results

- **`npm test`** (Node 22): `7` test files, `28` tests passed.
- **`npm run lint`**: Passed (`0` errors, `0` warnings).
- **`npm run build`**: Next.js 16.5.0 production build succeeded (`/` static + `/icon.svg`).
- **Playwright / Chrome visual inspection**: Checked `1440×900` (light & dark, Wave/Penguin/SightLine/Catch overview and step modes), `375×812`, and `320×640`. Confirmed `0` console/page errors, `0` horizontal overflow, and clean label spacing after adjusting `Group chat`, `Glasses`, and the top-left step callout badge.

---

## 5. Still Left To Do

1. Add `public/resume.pdf` (every `Resume` button still returns 404 until the PDF is placed there).
2. Review the uncommitted changes on `feat/isometric-redesign` (`git diff`) and commit when ready.
3. Optional: let me know if you want to reword SightLine's `"60% fewer vision calls"` metric.
