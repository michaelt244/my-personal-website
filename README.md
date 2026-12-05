# michael-portfolio

Personal portfolio for Michael Tiburcio, built with Next.js 16, Tailwind CSS 4 and Motion.

## Getting started

Requires Node 22 (see `.nvmrc`).

```bash
nvm use
npm install
npm run dev     # http://localhost:3000
```

Other scripts:

```bash
npm test        # Vitest unit tests
npm run lint    # ESLint
npm run build   # production build
```

## Editing content

All copy lives in [`src/data/portfolio.ts`](src/data/portfolio.ts): profile, experience,
projects, honors, clubs and skills. Components only read from it, so content changes
never need to touch a component.

### Adding project media

Projects without media show a tinted placeholder. To add a screenshot or a demo clip:

1. Put the file in `public/` (for example `public/projects/sightline.mp4`).
2. Set `media` on the project in `src/data/portfolio.ts`:

   ```ts
   media: {
     type: "video", // or "image"
     src: "/projects/sightline.mp4",
     alt: "SightLine describing a street crossing",
     poster: "/projects/sightline.jpg", // optional, videos only
   },
   ```

Media renders in a fixed 16:9 frame. Videos are muted, loop, and only load and play
while on screen; visitors who prefer reduced motion get native controls instead.

### Resume

The Resume buttons link to `/resume.pdf`. Put the current resume at `public/resume.pdf`
(not added yet).
