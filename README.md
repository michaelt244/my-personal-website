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

### How it's protected

- **Bots:** Vercel BotID checks every visit report and sign-in (`src/instrumentation-client.ts`
  lists the routes). Visits from bots, scripts, other sites or opted-out browsers are dropped.
  Each address (or IPv6 /64 network) saves at most 30 visits an hour, and the site at most 500.
- **The password:** it lives only in Vercel's environment variables. It never reaches the
  browser, so inspecting the page shows nothing. Sign-in is limited to 5 tries per address and
  20 for the whole site every 15 minutes. Browsers you've signed in on before skip the site-wide
  limit, so strangers guessing can't lock you out. A hidden trap field catches form-filling bots.
- **The stats themselves:** `/stats` renders nothing but the form until the server sees a valid,
  signed, `HttpOnly` session cookie. Editing the page or cookies in dev tools gets nowhere.
  Changing `STATS_PASSWORD` in Vercel signs every browser out.

The database test in `src/lib/visits-db.test.ts` runs only when `DATABASE_URL` is set:

```bash
DATABASE_URL=postgres://... npx vitest run src/lib/visits-db.test.ts
```
