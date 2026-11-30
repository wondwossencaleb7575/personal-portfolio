# Caleb Wondwossen — Portfolio: production handover

Final phase (6). This document is the single place to start: what the site is, how it's deployed, how to change it,
and what is still open.

## A. Project overview

A cinematic, single-page personal portfolio for **Caleb Wondwossen — Developer, Founder & Creative Technologist**,
founder of **Eagle Labs** (*Build. Solve. Launch.*). It tells one story in eight chapters:

| # | Chapter | What it does |
| --- | --- | --- |
| 01 | The Arrival | Pinned WebGL hero: an eagle in flight (an animation of Caleb's eagle picture in a 3D environment), in five scroll stages. Static poster on devices without hardware WebGL. |
| 02 | The Identity | Portrait, "Turning ideas into digital experiences.", Caleb's own introduction, facts |
| 03 | The Journey | Grade 9 → September 2025 → May 2026 → August 2026, with a sticky milestone marker |
| 04 | The Work | Horizontal project showcase on desktop, with real screenshots, previews and detail dialogs |
| 05 | The Arsenal | Capabilities by Build / Solve / Create / Share, plus a skill × project evidence matrix |
| 06 | The Vision | Eagle Labs, its long-term goal (stated as an ambition) and three directions |
| 07 | Beyond the Screen | Principles, threads, Guitar · Keyboard |
| 08 | The Connection | Contact channels, copy-email, return to the origin |

**Architecture** (details in `README.md` and `docs/PHASE1–5_REPORT.md`):
- a static Next.js App Router page;
- one Lenis smooth-scroll instance driven by GSAP's ticker;
- a single animation lifecycle hook (`useMotion`, gsap.matchMedia);
- the 3D hero lazy-loaded with React Three Fiber.

All copy is in `src/data/`. There is no backend, database, analytics or third-party script.

## B. Technology stack (exact versions in `package-lock.json`)

| | Version |
| --- | --- |
| Next.js (App Router, Turbopack) | 16.4.6 |
| React / React DOM | 19.3.0 |
| TypeScript | 5.x |
| Tailwind CSS | 4.3.3 |
| GSAP (ScrollTrigger, SplitText) | 3.15.1 |
| Lenis | 1.3.29 |
| three.js | 0.187.0 |
| @react-three/fiber | 9.8.2 |
| Node.js | 22.x (`engines` in `package.json`) |
| Package manager | npm (`package-lock.json`) |

## C. Deployment (Vercel, free Hobby plan)

**Production branch:** `main`. **Framework:** Next.js, auto-detected. No `vercel.json` is needed.

| Setting | Value |
| --- | --- |
| Install command | `npm install` (default) |
| Build command | `next build` (default) |
| Output | Next.js default |
| Node.js | 22.x (read from `engines`) |
| Environment variables | **None required** |

**Optional variable:** `SITE_URL`. Leave it unset on Vercel and the site uses Vercel's production domain automatically
(`VERCEL_PROJECT_PRODUCTION_URL`) for the canonical link, sitemap, robots and share-image URLs. Set
`SITE_URL=https://your-domain` only if you add a custom domain.

**Security headers and CSP** come from `next.config.ts` and need no Vercel setting.

### First deployment (import from GitHub, about 3 minutes)

1. Sign in at **vercel.com** (Hobby / free).
2. **Add New… → Project → Import Git Repository**. If asked, install the Vercel GitHub app for
   `wondwossencaleb7575`, then select **`personal-portfolio`**.
3. **Project Name:** `caleb-wondwossen`. That gives `https://caleb-wondwossen.vercel.app` if the name is free;
   otherwise Vercel adds a suffix.
4. Leave Framework (Next.js), Root Directory (`./`), build, install and output at their defaults. Add **no**
   environment variables.
5. **Deploy.**

### Updating the live site

Push to `main` and Vercel builds and deploys automatically. Pushes to other branches get preview URLs.

## D. Domain

- **Current production domain:** the free `*.vercel.app` address Vercel assigns (intended:
  `caleb-wondwossen.vercel.app`). HTTPS is automatic.
- **Custom domain (optional, later):**
  1. Vercel → Project → Settings → Domains → Add.
  2. Follow the exact DNS records Vercel shows: usually an `A` record for the apex and a `CNAME` for `www`. Don't
     delete existing records you don't recognise.
  3. Choose which of www / non-www redirects to the other.
  4. Set `SITE_URL` to the final URL and redeploy.

## E. Content management (all in `src/data/`)

| What | File |
| --- | --- |
| Name, roles, company, philosophy, hero headline | `profile.ts` (`profile`) |
| Identity chapter: headline, Caleb's intro, portrait, facts | `profile.ts` (`identityContent`) |
| Milestones and dates (`planned: true` = not happened yet, no date) | `journey.ts` |
| Projects: text, features, stack, images, links | `projects.ts` |
| Skills, groups, "Learning now", the "about three years" note | `skills.ts` |
| Eagle Labs: statement, long-term goal, directions (`activities` done, `planned` not started) | `eagleLabs.ts` |
| Teaching gallery: Caleb's statement, classroom photos | `gallery.ts` |
| Client name for the language-school project (`CLIENT_NAME`, `null` until approved) | `site.ts` |
| Principles, threads, interests, personal note | `beyond.ts` |
| Email and social links, closing line | `socials.ts` |
| Chapter names, menu summaries | `navigation.ts` |
| Page title and description (SEO) | `src/lib/seo/site.ts` |

**Unknown content** is written as `placeholder("…")` (imported from `src/data/site.ts`).
- `SHOW_PLACEHOLDERS = false` (the launch setting) hides them. Where something is pending, the public wording is
  honest, for example "Screenshots coming soon".
- Set it to `true` locally to see every missing item as a "+ Add: …" chip.

**Rules for content:**
- Never add dates, numbers, clients, testimonials or awards that aren't real.
- The Eagle Labs goal must stay worded as an ambition.

## F. Asset management

| Asset | Location | Notes |
| --- | --- | --- |
| Portrait | `public/identity/caleb-wondwossen.webp` | 1200×1500 (4:5), metadata stripped. Replace the file; update `alt` and size in `profile.ts`. |
| Project screenshots | `public/work/<project-slug>/N.webp` | Add files and list them in `projects.ts` (`images`: `src`, `width`, `height`, `alt`). |
| Academy screenshots | `public/work/academy/` | `1.webp` is the landing page. More: replace the remaining `placeholder("More Academy screenshots …")`. |
| Language-school client screenshots | `public/work/language-school-learning-system/` | **Only with the client's permission.** Replace the placeholder in `projects.ts`; remove anything confidential first. |
| Teaching gallery photos | `public/academy/gallery/` | WebP, about 1600px wide, 4:3 crop. Replace a `placeholder(…)` slot in `gallery.ts` with `{ src, width, height, alt, caption, kind }`. |
| Eagle Labs logo | (not supplied yet) | The site uses typographic wordmarks. A logo would go in `public/brand/`, used in Vision and the footer. |
| Favicon, app icons | `src/app/favicon.ico`, `icon.svg`, `apple-icon.png` | The "C." monogram. Replace the files to change them. |
| Share image | `src/app/opengraph-image.jpg` (+ `.alt.txt`) | 1200×630 |
| Hero eagle footage | `public/hero/eagle/` | Stacked-alpha flight loop (WebM + MP4, large + standard) from the PixVerse animation of Caleb's eagle picture, AI-upscaled, plus a still. Rebuild with `scripts/eagle/build_eagle_assets.py` (see `docs/EAGLE_HERO_REPORT.md`). |
| Hero fallback posters | `public/hero/eagle-{desktop,mobile}.webp` | Rendered from the live scene. Re-render if the hero changes (see `docs/EAGLE_HERO_REPORT.md`). Also used faintly behind the Connection chapter. |

**Privacy:**
- Don't add photos where students' faces are visible unless Caleb has their permission (from parents or guardians for
  minors). Two HUMS screenshots were removed for this reason; the classroom photo shows students from behind.
- Blur names, file paths, accounts and private records on screens before adding a file. The projector photo's Windows
  user name is blurred.
- Crop browser tabs and address bars out of screen recordings.
- The client's name, branding and screenshots appear only after the founder agrees: set `CLIENT_NAME` in `site.ts`.
Images go through `next/image`; WebP is preferred.

## G. Maintenance

**Run locally:**

```bash
npm install
```

```bash
npm run dev
```

**Production check:**

```bash
npm run build && npm start
```

**Quality checks:**

```bash
npm run lint && npm run typecheck
```

**Browser test suites** need Playwright, which isn't a project dependency:

```bash
npm i -D playwright axe-core && npx playwright install chromium
```

Then, with `npm start` running:

```bash
node tests/phase1.e2e.mjs http://localhost:3000 .e2e-screenshots
```

The same pattern runs `phase2`–`phase5`; `tests/a11y.axe.mjs` takes the URL only.

**Troubleshooting:**

| Symptom | Likely cause and fix |
| --- | --- |
| Vercel build fails on Node | Make sure Settings → Node.js matches 22.x (from `engines`) |
| 3D hero shows a still image | Expected on devices without hardware WebGL. `?webgl=force` overrides, for testing only. |
| Wrong canonical or share URL | Set `SITE_URL` to the real domain and redeploy |
| Scroll positions look off after editing content | Pins are measured at load. Hard-refresh; check that the console is free of errors. |
| Debugging the 3D | `?debug3d` (renderer and state on `window`), `?quality=low` / `medium` / `high` |

## H. Remaining limitations

- **Open content:**
  - the exact year Caleb was in Grade 9;
  - more Academy screenshots (one is live);
  - client permission for the language-school project: name, branding, screenshots;
  - dates for the planned Python Programming and AI Prompt Engineering courses;
  - more teaching photos (two are live);
  - Caleb's personal philosophy (the "In his words" section appears automatically once added);
  - an Eagle Labs logo (optional).
- **Unverified from the build environment:** real devices (iOS Safari, Android, Firefox) and real-GPU frame rates;
  LinkedIn, Telegram, Instagram and TikTok pages (network-blocked there; URLs are exactly as supplied).
- **Known and accepted (see `docs/PHASE5_REPORT.md`):**
  - CSP uses `'unsafe-inline'` because the page is static;
  - about 13 KiB of framework polyfills;
  - Lighthouse's simulated mobile LCP reads above target, while measured LCP is within it.
- **Search:** the sitemap and metadata are ready. Indexing happens only after the site is submitted (section I).

## I. Launch verification

Filled in with actual results in `docs/PHASE6_REPORT.md`.

**Search Console** (after the first deployment):
1. search.google.com/search-console → Add property → URL prefix → the production URL.
2. Verify it, using the HTML-tag method through `metadata.verification` in `src/app/layout.tsx`, or DNS for a custom
   domain.
3. Submit `<production URL>/sitemap.xml`.
4. Use URL Inspection → Request indexing.
