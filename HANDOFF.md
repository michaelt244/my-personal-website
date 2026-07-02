# Personal Website — Handoff

Last updated: 2026-07-01

## What this is
A personal portfolio site for **Michael Tiburcio** (CS junior at Santa Clara,
recruiting for Summer 2027). The concept: a **horizontally-scrolling, paper-cut
storybook world** (inspired by Justin Sun's "walk through the jungle" site). A
stylized character of Michael in the **SCU Broncos #11 kit** runs on-screen while
a soccer-stadium world scrolls past. Each zone of the field is a life chapter.

## The story / zones (left → right)
1. **Kickoff / Hero** — name, tagline, GitHub / LinkedIn / Email
2. **Education** — SCU card (GPA 3.6, Class of 2028) + Buck the Bronco mascot
3. **Experience** — teammates = internships: Meta, HFSV, Wave, IBM (hover for details)
4. **Projects** — gold power-up tokens: Catch 🏆, Penguin 🐧, SightLine 👁️ + GitHub link
5. **Leadership** — MLT Fellow + ColorStack banners
6. **Goal / Contact** — "Summer 2027 — Open to Internships" + contact links

## Tech stack
- **React 19 + Vite** (build tool)
- **GSAP + ScrollTrigger** — pins the scene and converts vertical scroll into
  horizontal movement
- **Tailwind CSS 3** — styling
- Assets: paper-cut art generated with **Z-Image** (HuggingFace) + **BiRefNet/rembg**
  background removal, exported as **WebP**

## How to run
Requires **Node 20+** (Vite 8). Node version is pinned in `.nvmrc` to 22.

```bash
nvm use 22        # or: nvm install 22
npm install
npm run dev       # http://localhost:5173
npm run build     # production build into dist/
```

## Scrolling / navigation — how it works (IMPORTANT)
The site uses **normal page scroll**, converted to horizontal movement. All work:
- **Top nav bar** — click Kickoff / Education / Experience / … to jump to a zone
  (smooth-scrolls the window). Best for laptops. See `src/components/NavBar.jsx`.
- Trackpad two-finger scroll (vertical gesture)
- Mouse wheel
- Dragging the scrollbar
- **Keyboard: ↓ arrow, Space, Page Down**

You do **not** need a horizontal gesture. As you scroll down, the world moves
right and the character "runs" in place.

**If scrolling does nothing:**
1. Hard refresh: **Cmd+Shift+R** (clears a stale build).
2. Make sure the dev server was restarted after the last code change.
3. Confirm you're on Node 22 (`node -v`) — a failed build can serve stale files.
4. Known past bug (already fixed): `height:100%` + `overflow-x:hidden` on
   `body`/`#root` in `src/index.css` turned the body into a fixed-height scroll
   container and broke ScrollTrigger. Do **not** re-add those rules.

## Project structure
```
src/
  App.jsx                      # renders <Scene/>
  index.css                    # base styles, fonts, animations
  hooks/
    useHorizontalScroll.js     # GSAP ScrollTrigger pin + horizontal translate
  components/
    Scene.jsx                  # pinned section; mounts layers, zones, character
    Character.jsx              # the on-screen running character (outside the track)
    Teammate.jsx               # player cutout, tinted per company, hover card
    ProjectBanner.jsx          # power-up token, hover card
    InfoCard.jsx               # reusable hover popup
    layers/
      BackgroundLayer.jsx      # tiled stadium panorama (parallax world)
      ForegroundLayer.jsx      # Experience + Projects + Leadership zones
    zones/
      ZoneHero.jsx
      ZoneEducation.jsx        # + mascot
      ZoneExperience.jsx       # 4 teammates (data-driven)
      ZoneProjects.jsx         # 3 project tokens (data-driven)
      ZoneLeadership.jsx
      ZoneGoal.jsx
  assets/
    generated/                 # WebP art + images.js index
    placeholders.js            # legacy SVGs (only SCU_LOGO_SVG still used)
```

Zone/character positions are set with `left: 'NNvw'` and `bottom: 'NN%'` inline
styles. The track is `600vw` wide (≈100vw per zone).

## Art asset pipeline (how to regenerate / add art)
Tooling lives in a local venv (gitignored): `.venv-tools/` with `rembg`, `pillow`,
`onnxruntime`.

1. Generate an image with the Z-Image tool (paper-cut prompt; see git history /
   commit messages for the exact prompts used). Note the returned image URL.
2. Download it, then remove background + crop + convert to WebP:
   ```python
   from rembg import remove
   from PIL import Image
   im = Image.open('raw.webp')
   out = remove(im)
   out = out.crop(out.getbbox())
   out.save('name.webp', 'WEBP', quality=90, method=6)
   ```
3. Drop the `.webp` into `src/assets/generated/` and export it from `images.js`.

Current assets: `character.webp`, `mascot.webp`, `teammate.webp` (blue base kit,
tinted via CSS `hue-rotate` per company), `powerup.webp`, `stadium-bg.webp`.

## Current status
- v1 complete on branch **`feat/soccer-parallax-website`** (not yet merged to main).
- Build is clean; total art payload ~380 KB (WebP).
- Personal reference photos live in `references/` (gitignored — not committed).

## Known limitations / TODO
- **Teammate kits** are one blue template recolored with `hue-rotate`. Meta/HFSV/
  Wave read well; IBM is a darkened approximation. For brand-accurate kits,
  generate 4 distinct teammate images.
- Only the **hero character** is styled to look like Michael; teammates + mascot
  faces are generic (intentional).
- **Not mobile-optimized** yet — horizontal scroll works on desktop; needs a
  touch/mobile pass.
- **No resume PDF download** button yet; `resume.md` also has spacing artifacts
  from a PDF paste that are worth cleaning.
- **Not deployed** — next step is Vercel (`npx vercel`), or connect the GitHub repo.

## Next steps (suggested order)
1. View it, fine-tune positions/sizes/pacing.
2. Deploy to Vercel for a shareable link.
3. Generate 4 distinct teammate kits (brand accuracy).
4. Mobile/responsive pass.
5. Clean up `resume.md` + add a PDF download button in the Goal zone.
