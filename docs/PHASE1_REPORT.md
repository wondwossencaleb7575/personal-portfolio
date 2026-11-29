# Phase 1 — Foundation & Experience Architecture: delivery report

## 1. Implementation summary

The working directory was empty, so Phase 1 starts from a fresh Next.js 16 App Router project (`create-next-app`,
npm). Before writing anything, I read Caleb's existing GitHub portfolio (`Eagle-Labs-Portfolio`, a single 1.2 MB static
`index.html` with three.js). It is not a codebase to extend, but its bio, project descriptions, principles and contact
channels are the source for every line of copy here, so nothing is invented.

Delivered:

- **Design system**: palette, fluid type scale, motion tokens and layering in `src/styles/tokens.css`, exposed as Tailwind
  utilities through `@theme static`. Space Grotesk, Inter and JetBrains Mono are self-hosted by `next/font`. Film grain,
  outline display type and masked lines make up the visual language.
- **Scrolling engine**: one Lenis instance driven by GSAP's ticker and synced with ScrollTrigger. It switches live to
  native scrolling under reduced motion. Every same-page link goes through one `scrollToTarget` function, which also
  moves focus and updates the hash.
- **Chapter system**: `ChapterWrapper` supports `flow`, `full`, `pinned` and `horizontal` layouts. A named scene from a
  central registry drives each animated chapter, and chapters can use different approaches.
- **All eight chapters** are built as presentable, server-rendered placeholders:
  - Arrival: typographic hero, 3D slot, scroll cue.
  - Identity: the representative **pinned** sequence, where each role fills from an outline as you scroll.
  - Journey: a scroll-drawn timeline.
  - Work: the representative **horizontal** showcase.
  - Arsenal: an editorial capability index.
  - Vision: parallax on Build / Solve / Launch.
  - Beyond: a line-by-line reveal of the published principles.
  - Connection: the published contact channels.
- **Navigation**: a fixed minimal bar with a wordmark, a live chapter indicator (01 / 08 · Arrival) and a menu toggle.
  The full-screen chapter menu has dialog semantics, a focus trap, Escape to close, an inert page behind it, and
  animated open and close. A hairline progress bar tracks the whole document.
- **Preloader**: server-rendered brand mark with no fake percentage. It waits for fonts (capped at 2.5 s) plus a 0.9 s
  minimum on the first visit of a session only, and has no minimum on repeat visits or under reduced motion. A CSS
  failsafe removes it even if JavaScript never runs. Its exit fires the hero intro.
- **3D integration point**: the R3F canvas is lazy-loaded with `ssr: false` after the site is revealed and the browser
  is idle, and only when WebGL exists. The render loop stops when the hero is offscreen or motion is reduced. If the
  WebGL context is lost, it falls back to CSS. The CSS light fallback always renders underneath. The object shown is a
  placeholder; the real hero is Phase 2.

## 2. Final architecture

```
src/
  app/
    layout.tsx            fonts, metadata, viewport, <noscript> preloader guard, SiteShell
    page.tsx              chapter order (Server Component)
    loading.tsx           route-level fallback (brand mark)
    globals.css           Tailwind + tokens + base/components layers
  chapters/
    Arrival/Arrival.tsx   Identity/Identity.tsx   Journey/Journey.tsx
    Work/Work.tsx  Work/ProjectPanel.tsx          Arsenal/Arsenal.tsx
    Vision/Vision.tsx     Beyond/Beyond.tsx       Connection/Connection.tsx
  components/
    layout/SiteShell.tsx  layout/ChapterWrapper.tsx (ChapterWrapper + ChapterLabel)
    motion/SmoothScroll.tsx  motion/ScrollScene.tsx  motion/HorizontalTrack.tsx  motion/Reveal.tsx
    navigation/Navbar.tsx  navigation/MenuOverlay.tsx  navigation/ScrollProgress.tsx
    three/SceneSlot.tsx  three/SceneCanvas.tsx  three/SceneFallback.tsx
    ui/Button.tsx  ui/Preloader.tsx
  data/navigation.ts  data/profile.ts  data/projects.ts
  hooks/useMotion.ts  hooks/useActiveChapter.ts  hooks/useReducedMotion.ts  hooks/useIsomorphicLayoutEffect.ts
  lib/animations/gsap.ts  scenes.ts  tokens.ts  media.ts
  lib/scroll/lenis.ts  scrollState.ts  scrollTo.ts
  lib/utils/siteReady.ts  webgl.ts  cn.ts
  styles/tokens.css  styles/animations.css
tests/phase1.e2e.mjs  tests/lifecycle.e2e.mjs
```

### Deviations from the proposed structure, and why

- **Added** `motion/ScrollScene.tsx` and `motion/HorizontalTrack.tsx`. Pinned and horizontal behaviour needs a client
  boundary, but chapters should stay Server Components. `ChapterWrapper` (server) delegates to `ScrollScene` (client) by
  scene *name*, because functions can't cross the server/client boundary.
- **Added** `three/SceneSlot.tsx`. `next/dynamic` with `ssr: false` must live in a Client Component, and the slot is
  where the "load 3D or not" decision belongs.
- **Added** `lib/animations/scenes.ts`, a single registry for chapter timelines, instead of spreading GSAP code across
  chapter files.
- **Not created**: a chapter folder per chapter with multiple files (only Work needed two), `lib/utils` helpers that
  weren't needed, and **Zustand**. Shared state is limited to scroll values (a mutable object plus listeners, read every
  frame without React renders) and a one-shot "site ready" signal, so no store library is justified.
- `src/app/loading.tsx` exists as asked, but the home page is fully static, so it only matters for future routes
  (Phase 4 case studies).

## 3. Components created

| Component | Type | Role |
| --- | --- | --- |
| `SiteShell` | Server | Skip link, engine, preloader, nav, progress, `<main>`, footer, grain |
| `ChapterWrapper` / `ChapterLabel` | Server | Section semantics, layout mode, optional scene, the "04 — The Work" marker |
| `SmoothScroll` | Client | The Lenis instance, ticker sync, scroll state, hash-link routing, refresh on fonts/load |
| `ScrollScene` | Client | Runs a named registry scene on its element through `useMotion` |
| `HorizontalTrack` | Client | Pinned horizontal sequence on desktop (with keyboard focus handling); vertical stack elsewhere |
| `Reveal` | Client | One-time entrance (`up`, `fade`, `stagger`) |
| `Navbar` | Client | Wordmark, live chapter indicator, menu toggle, hides while reading downward |
| `MenuOverlay` | Client | Accessible full-screen chapter index |
| `ScrollProgress` | Client | Document progress hairline (direct DOM writes, no React renders) |
| `Preloader` | Client | Branded entrance, readiness-based, with a failsafe |
| `Button` | Server | The single CTA style (`<a>` or `<button>`) |
| `SceneSlot` / `SceneCanvas` / `SceneFallback` | Client / Client (lazy) / Server | 3D loading, placeholder scene, CSS atmosphere |
| `ProjectPanel` | Server | Editorial project panel for the Work track |
| `Arrival` … `Connection` | Server | The eight chapters |

## 4. Dependencies

Scaffolded by `create-next-app@16.4.6`: `next 16.4.6`, `react`/`react-dom 19.3.0`, `tailwindcss` and
`@tailwindcss/turbopack 4.3.3`, `typescript 5`, `eslint 9`, `eslint-config-next 16.4.6`.

Added:

| Package | Version | Why |
| --- | --- | --- |
| `gsap` | 3.15.1 | Timelines and ScrollTrigger (pinning, scrubbing, `containerAnimation`, `matchMedia`) |
| `lenis` | 1.3.29 | Smooth scrolling |
| `three` | 0.187.0 | WebGL |
| `@react-three/fiber` | 9.8.2 | React renderer for three.js (peer range covers React 19.3) |
| `@types/three` (dev) | 0.187.0 | Types |

Not added: `@react-three/drei` (nothing in Phase 1 needs it; Phase 2 may), `zustand`, `@gsap/react` (`useMotion` covers
it in about 20 lines), `clsx`, and Playwright as a project dependency (see section 9).

## 5. Important architectural decisions

1. **Chapters are Server Components.** All content ships as HTML and is readable without JavaScript. Only the motion
   wrappers, navigation and 3D are client code.
2. **One motion lifecycle: `useMotion`.** Every animation runs inside `gsap.matchMedia(scope)` with conditions for motion
   or reduce, and mobile, tablet or desktop. GSAP records everything created inside it and reverts it together. It
   rebuilds automatically when a breakpoint or the reduced-motion preference changes, and reverts on unmount. As a
   result, cleanup, responsiveness and the reduced-motion alternatives come from the same mechanism. Duplicate
   ScrollTriggers aren't possible.
3. **Hidden states live in JavaScript, never CSS.** Elements start visible. Scenes set their "from" states only under
   the `motion` condition. Without JavaScript, with reduced motion, or if a scene fails, the content stays visible. The
   preloader covers the frame where SSR markup switches to the animated start state.
4. **Data attributes for motion hooks** (`data-identity="fill"`, `data-track-item`). Class names stay free for styling.
5. **IntersectionObserver for the active chapter**, not ScrollTrigger. It's native, it can't go stale when pins add
   spacing, and it re-renders the nav 8 times per full scroll instead of every frame.
6. **The scene stage pins, not the section.** Pin spacing stays inside the `<section>`, so anchors, the active-chapter
   band and focus targets all keep using the section's top edge.
7. **The menu overlay sits outside the header.** The header slides with a transform, and a transformed ancestor would
   trap `position: fixed`.

## 6. Scrolling infrastructure

```
gsap.ticker ──► lenis.raf(time)            (one clock; lagSmoothing(0) while Lenis runs)
lenis "scroll" ──► ScrollTrigger.update
ScrollTrigger (document tracker, start 0 → max) ──► scrollState {y, progress, velocity, direction}
       └──► subscribers: ScrollProgress (quickSetter scaleX), Navbar (hide/show), SceneCanvas (reads in useFrame)
click on a[href^="#"] ──► scrollToTarget(id, {focus, updateHash}) ──► lenis.scrollTo(el) | window.scrollTo
```

- **Single instance.** `SmoothScroll` mounts once in `SiteShell`, and `lib/scroll/lenis.ts` holds the instance. `start()`
  returns early if one already exists. Verified in the browser: exactly one `html.lenis` root, including after
  StrictMode double-mounts.
- **Reduced motion.** No Lenis at all, so scrolling is native. Programmatic scrolls jump instead of animating. Changing
  the OS setting while the page is open destroys or recreates Lenis and refreshes triggers.
- **Anchors.** Lenis's own `anchors` option is off, because one delegated handler covers nav, menu, skip link, footer and
  in-content links. Scroll duration scales with distance (0.9–2.4 s, quart in-out). Focus moves to the section on
  arrival, and the hash is updated with `replaceState`. A deep link on first load (`/#arsenal`) is honoured after fonts
  load and triggers refresh, so pin spacing is already in place.
- **Refresh.** `refreshScroll()` runs `ScrollTrigger.sort()` + `refresh()` on `document.fonts.ready`, on `load` and
  before the preloader exits. `ignoreMobileResize` stops URL-bar show/hide on phones from re-laying-out pins.
  Pin lengths and track distances are functions with `invalidateOnRefresh`, so resizes recalculate them.
- **Chapter modes**:
  - `flow`: natural scroll, optional scene.
  - `pinned`: the Identity scene pins for 2.4 viewport heights on desktop and 1.6 on tablet, with no pin on mobile.
  - `horizontal`: `HorizontalTrack` pins and translates on desktop with motion allowed, and uses a vertical stack (2
    columns on tablet) everywhere else. Panel visuals drift through `containerAnimation`. Keyboard focus on a panel
    scrolls the page to that panel's position in the sequence.

## 7. Tests executed and results

All of these were run in this session against real builds.

| Check | Command / method | Result |
| --- | --- | --- |
| TypeScript | `npx tsc --noEmit` | Pass, 0 errors |
| Lint | `npx eslint` | Pass, 0 errors, 0 warnings |
| Production build | `npm run build` (clean `.next`) | Pass. `/` prerendered as static |
| Browser acceptance (production server, Chromium) | `node tests/phase1.e2e.mjs` | **38 / 38 pass** |
| StrictMode lifecycle (dev server) | `node tests/lifecycle.e2e.mjs` | Pass. Pins 2 → 0 (resized to mobile) → 2 (resized back); one Lenis root; document height identical before and after |
| Visual review | Screenshots at 1440×900, iPhone 13, 834×1112, reduced motion, no WebGL | Reviewed; three issues found and fixed: clipped descenders in Identity, outline type too faint, gray slab in Vision before reveal |

The 38 browser checks cover:

- **Desktop**: preloader exits; a single Lenis instance; 8 chapters in order; heading structure (1 h1, 7 h2); exactly 2
  pins; horizontal track active; WebGL mounted; no horizontal overflow; Identity pinned at top=0 mid-sequence with fills
  scrubbing; nav indicator updates; track translates (x = −1080 at midpoint); last panel fully visible at the end;
  progress bar 1.000 at the bottom and 0.000 at the top; every `#` link has a target; deep link lands at top=0; zero
  console errors.
- **Menu**: reachable by keyboard; focus moves in; page inert; focus trapped over 12 Tabs; Escape closes and returns
  focus; links to 5 chapters each land at top=0 with the right hash and focus.
- **Mobile** (iPhone 13): no pinning; vertical work list; no overflow; menu navigation works; zero errors.
- **Tablet**: Identity pins, Work stays vertical; no overflow; zero errors.
- **Reduced motion**: preloader 0.49 s; native scroll; no pins or hijacking; every text element visible; zero errors.
- **No WebGL** (`--disable-webgl --disable-3d-apis`): CSS fallback, no canvas, zero errors.

Not tested: real Safari and Firefox, real touch devices, and screen readers (only semantics and focus behaviour were
checked programmatically). Lighthouse was not run.

## 8. Known limitations

- **Placeholder 3D.** The icosahedron only proves the pipeline. Phase 2 replaces it.
- **Dev-console warning** `THREE.Clock: This module has been deprecated` comes from inside React Three Fiber 9.8.2, not
  this code. It's harmless, and should go away once R3F moves to `THREE.Timer`.
- **Content gaps**: Journey dates, Caleb's personal story, ambitions and long-term direction, and project media and case
  studies are all missing. They render as clear "to be added" states. Contact channels are copied from the Eagle Labs
  site; confirm they're the ones you want on a personal portfolio.
- **Nav hides while scrolling down** (it returns on any upward scroll or keyboard focus). After jumping down through the
  menu, the bar stays hidden until you scroll up. That's intentional, but easy to change in `Navbar.tsx`.
- **Preloader timing**: about 2.5 s from navigation to the fully revealed site on a first visit in headless Chromium
  (0.9 s brand minimum + font wait + 1.3 s curtain). Repeat visits in the same session skip the minimum.
- Partial Prefetching and Cache Components from the Next.js 16.4 template are left on. They're harmless for one static
  route and relevant once case-study routes exist.

## 9. Run locally

```bash
npm install
```

```bash
npm run dev
```

Production check:

```bash
npm run build && npm start
```

Browser checks (Playwright isn't a dependency; install it once):

```bash
npm i -D playwright && npx playwright install chromium
```

```bash
npm run test:e2e
```

## 10. Phase 2 — recommended implementation points

Phase 2 builds the abstract 3D hero, the environment and scroll-controlled 3D. Files it is expected to **extend or
modify**:

| File | Phase 2 work |
| --- | --- |
| `src/components/three/SceneCanvas.tsx` | Replace `PlaceholderObject` with the real hero; add post-processing and environment; keep the frameloop/IO/context-loss logic |
| `src/components/three/SceneSlot.tsx` | Possibly a low-power tier (`navigator.hardwareConcurrency`, `deviceMemory`) and asset preloading after reveal |
| `src/components/three/SceneFallback.tsx` | Match the fallback to the final hero's palette and composition |
| `src/lib/scroll/scrollState.ts` | Add per-chapter progress if the camera path needs it (no React state) |
| `src/lib/animations/scenes.ts` (`arrival`) | Hand the hero's scroll-out to the 3D camera; sync the intro timeline with the scene's entrance |
| `src/chapters/Arrival/Arrival.tsx` | Final hero composition and copy around the 3D object |
| `src/lib/animations/tokens.ts`, `src/styles/tokens.css` | Any new motion or colour tokens the 3D language needs |
| `package.json` | Likely `@react-three/drei` and/or `@react-three/postprocessing`, only if used |

Guidance for Phase 2:

- Keep three.js out of the initial bundle (the current `next/dynamic` split).
- Read scroll in `useFrame` from `scrollState`, never React state.
- Dispose custom geometries, materials and textures in effect cleanups.
- Keep `frameloop="demand"` under reduced motion.
- Re-run `tests/phase1.e2e.mjs` (it asserts WebGL mounting, the fallback and zero console errors).
