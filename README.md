# Caleb Wondwossen — Portfolio

A cinematic, scroll-driven personal portfolio for Caleb Wondwossen: developer, founder of Eagle Labs, creative technologist.
**Build. Solve. Launch.**

Phase 1 laid the foundation (design system, scrolling and animation architecture), Phase 2 built the cinematic 3D
hero "The Origin", Phase 3 completed the eight-chapter story, and Phase 4 added the interaction layer (cinematic
menu cuts, chapter rail, companion cursor, interactive project previews, selective SplitText, copy-email, scroll
restoration), and Phase 5 made it production-ready (hardware-only WebGL, faster intro, accessibility fixes,
SEO metadata/icons/sitemap/JSON-LD, security headers). The hero's centrepiece is now an eagle in flight, built
from an animation of Caleb's eagle picture ([`docs/EAGLE_HERO_REPORT.md`](docs/EAGLE_HERO_REPORT.md)). Reports: [`docs/PHASE1_REPORT.md`](docs/PHASE1_REPORT.md), [`docs/PHASE2_REPORT.md`](docs/PHASE2_REPORT.md),
[`docs/PHASE3_REPORT.md`](docs/PHASE3_REPORT.md), [`docs/PHASE4_REPORT.md`](docs/PHASE4_REPORT.md),
[`docs/PHASE5_REPORT.md`](docs/PHASE5_REPORT.md).

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS 4 · GSAP 3 + ScrollTrigger · Lenis · three.js + React Three Fiber

## Configuration

Copy `.env.example` to `.env.local` (never commit it) and set `SITE_URL` to the production URL once the domain is
confirmed. It enables the canonical link, sitemap entries and absolute share URLs; nothing is hardcoded. On Vercel the
production domain is picked up automatically. Security headers (CSP etc.) live in `next.config.ts` and apply to
production builds only.

## Run locally

Requires Node.js 20.9 or newer (developed on Node 22).

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000.

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build (includes type checking) |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint (Next.js core-web-vitals + TypeScript rules) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test:e2e` | Browser acceptance checks against a running server on port 3000 (needs Playwright, see below) |

The browser checks use Playwright, which is not a project dependency. Install it once with
`npm i -D playwright && npx playwright install chromium`, then start the app (`npm run build && npm start`) and run
`npm run test:e2e`. `tests/phase2.e2e.mjs` checks the 3D hero (stages, GPU memory, fallbacks),
`tests/phase3.e2e.mjs` checks every chapter (dialogs, deep links, layouts per device), `tests/phase4.e2e.mjs`
checks the interaction layer (cursor, menu, rail, previews, copy, restoration, touch, reduced motion),
`tests/phase5.e2e.mjs` checks production readiness (headers, metadata, icons, robots, sitemap, JSON-LD, assets, links),
`tests/a11y.axe.mjs` runs an axe-core WCAG 2.2 AA audit in six states (needs `npm i -D axe-core`), and
`tests/lifecycle.e2e.mjs` runs against `npm run dev` and checks StrictMode cleanup.

Add `?debug3d` to the URL to expose the renderer and hero state on `window`. Add `?quality=high|medium|low` to force a
3D quality tier, and `?webgl=force` / `?webgl=off` to override hardware-WebGL detection (software renderers get the
poster by default).

## Where things live

```
src/
  app/            layout (fonts, metadata), page (chapter order), loading, globals.css
  chapters/       one folder per chapter (Arrival … Connection) — Server Components
                  Arrival/ also owns its choreography (ArrivalAnimations.ts) and layout (arrival.css)
  components/
    layout/       SiteShell, ChapterWrapper (+ ChapterLabel)
    motion/       SmoothScroll (Lenis), ScrollScene, HorizontalTrack, Reveal
    navigation/   Navbar, MenuOverlay, ScrollProgress
    three/        SceneSlot (loader/decider), SceneCanvas (R3F, lazy), SceneFallback (poster),
                  HeroScene + HeroEagle/Camera/Particles/Atmosphere
    ui/           Button, Preloader
  data/           all copy lives here: profile, journey, projects, skills, eagleLabs, beyond, socials,
                  navigation; site.ts holds the placeholder system (SHOW_PLACEHOLDERS)
  hooks/          useMotion (GSAP lifecycle), useActiveChapter, useReducedMotion, …
  lib/
    animations/   gsap.ts (plugin registration), scenes.ts (chapter timelines), tokens.ts, media.ts
    scroll/       lenis.ts (instance holder), scrollState.ts, scrollTo.ts
    three/        heroState.ts (GSAP ↔ 3D contract), eagle.ts (footage + shader), geometry.ts, materials.ts,
                  performance.ts
    utils/        siteReady.ts, webgl.ts, cn.ts
  styles/         tokens.css (design tokens → Tailwind theme), animations.css (CSS-only motion)
scripts/eagle/    build_eagle_assets.py (+ upscale_frames.py, realesrgan_onnx.py) — rebuilds public/hero/eagle/
tests/            Playwright acceptance + lifecycle scripts
```

## Content rules

All copy is in `src/data/`. It comes from Caleb's published Eagle Labs site, his project repositories and the
phase briefs. Do not add dates, statistics, clients, testimonials or achievements Caleb hasn't provided. Unknown
values are written as `placeholder("…")` and render as "+ Add: …" chips; set `SHOW_PLACEHOLDERS = false` in
`src/data/site.ts` to hide them all. The full list is in `docs/PHASE3_REPORT.md` (section F).
