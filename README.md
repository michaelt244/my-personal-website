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

## Visitor tracking

Each visit to the home page is logged to the same Postgres database as the guestbook: when,
the city (from Vercel's headers), who owns the visitor's network (from IPinfo Lite), the site
that sent them, any `?r=` tag, and whether they opened the resume, LinkedIn, GitHub or email.
IP addresses are only stored as a salted hash.

- **See it:** sign in at `/stats`. Signing in also stops counting your own browser.
- **Tag a link:** add `?r=<name>` to the site link you hand out, for example
  `https://michaeltiburcio.xyz/?r=stripe`. Visits from that link show the tag.
- **Big-picture numbers:** Vercel Web Analytics, in the project's Analytics tab.

It needs these environment variables (in `.env.local` locally, and in Vercel):

| Variable | What it's for |
| --- | --- |
| `IPINFO_TOKEN` | IPinfo Lite token, for the network owner. Without it the network column stays empty. |
| `STATS_PASSWORD` | Password for `/stats`. |
| `STATS_SECRET` | Random value (`openssl rand -base64 32`). Signs the `/stats` cookie and salts IP hashes. |

The database test in `src/lib/visits-db.test.ts` runs only when `DATABASE_URL` is set:

```bash
DATABASE_URL=postgres://... npx vitest run src/lib/visits-db.test.ts
```
