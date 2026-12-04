# SykoNaught.com

Portfolio and home base for SykoNaught. Next.js 16 (App Router), Tailwind CSS 4, Motion.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
```

## Adding a project
Everything lives in `lib/projects.js`. Add an entry and it appears on `/work`,
gets its own `/work/<slug>` page, and joins the stacked home-page showcase if `featured: true`.
`cover` is the card image, `poster` the full-screen panel/header image, `video` an optional
looping clip, and `gallery` the images on the project page. Put files in `public/images/work`
and `public/videos`.

## Map
- `components/EmberField.js`: the arrival visual, embers and smoke on canvas 2D, no libraries
- `components/Hero.js`: the wordmark reveal
- `components/Statement.js`: pinned intro statement that lights up word by word as you scroll
- `components/Showcase.js`: stacked full-screen project panels
- `components/MoreWork.js`: list with a cursor-following preview
- `components/Cursor.js`: custom cursor (desktop only)
- `app/opengraph-image.js`: auto-generated social share image

## Deploying on Vercel
Root Directory: the repo root (leave it blank). Framework preset: Next.js. No environment variables or API keys are needed.
