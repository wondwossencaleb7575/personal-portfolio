# Caleb Wondwossen — Portfolio

A cinematic, scroll-driven personal portfolio for Caleb Wondwossen: developer, founder of Eagle Labs, creative technologist.
**Build. Solve. Launch.**

Phase 1 of 6: the foundation, the design system and the scroll and animation architecture. See
[`docs/PHASE1_REPORT.md`](docs/PHASE1_REPORT.md) for the full delivery report.

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS 4 · GSAP 3 + ScrollTrigger · Lenis · three.js + React Three Fiber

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
`npm run test:e2e`. `tests/lifecycle.e2e.mjs` runs against `npm run dev` and checks StrictMode cleanup.

## Where things live

```
src/
  app/            layout (fonts, metadata), page (chapter order), loading, globals.css
  chapters/       one folder per chapter (Arrival … Connection) — Server Components
  components/
    layout/       SiteShell, ChapterWrapper (+ ChapterLabel)
    motion/       SmoothScroll (Lenis), ScrollScene, HorizontalTrack, Reveal
    navigation/   Navbar, MenuOverlay, ScrollProgress
    three/        SceneSlot (loader/decider), SceneCanvas (R3F, lazy), SceneFallback (CSS)
    ui/           Button, Preloader
  data/           navigation.ts (chapters), profile.ts, projects.ts — all copy lives here
  hooks/          useMotion (GSAP lifecycle), useActiveChapter, useReducedMotion, …
  lib/
    animations/   gsap.ts (plugin registration), scenes.ts (chapter timelines), tokens.ts, media.ts
    scroll/       lenis.ts (instance holder), scrollState.ts, scrollTo.ts
    utils/        siteReady.ts, webgl.ts, cn.ts
  styles/         tokens.css (design tokens → Tailwind theme), animations.css (CSS-only motion)
tests/            Playwright acceptance + lifecycle scripts
```

## Content rules

All copy is in `src/data/`. It comes from Caleb's published Eagle Labs site and the Phase 1 brief. Do not add dates,
statistics, clients, testimonials or achievements Caleb hasn't provided. Unknown values are `null` and render as
"to be added".
