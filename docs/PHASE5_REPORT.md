# Phase 5 — Performance, SEO, Accessibility & Production Readiness: report

Branch `phase-5`, built on `phase-4`. Nothing was deployed.

**Measurement context.** All numbers come from this cloud container: Lighthouse 12.8 in headless Chromium 1243 against
`next start`, with no GPU, so WebGL runs in software (SwiftShader). Lighthouse's default mobile mode *simulates*
throttling (the "Lantern" model); I also ran *applied* throttling (`--throttling-method=devtools`) and measured directly
in the browser with the Performance APIs. Every number below was actually measured. Real devices will differ.

## Audit findings (before any change)

| Area | Finding |
| --- | --- |
| Performance | **Total blocking time 18.2 s (mobile) and 34.6 s (desktop).** Cause, proven by re-running with WebGL disabled (TBT → 0.8 s): software-rendered WebGL running the 3D scene on the CPU. Real users with blocklisted GPUs, VMs or very low-end devices hit the same path. |
| Performance | LCP is the hero headline. 86% of it is render delay: the cinematic intro held the text below its mask until the preloader finished (900 ms minimum on a first visit, then a 1.6 s rise). |
| Performance | ScrollTrigger refreshed the layout three times during load (fonts, `load`, preloader); the Phase 4 preloader also waited for `load`. |
| Images | The portrait was served about 31 KiB larger than needed on phones (`sizes`) and about 21 KiB larger on laptops (image breakpoint gap). |
| Accessibility | Lighthouse desktop 96: contrast failures in dimmed states (Journey inactive steps, off-centre Work panels at 2.7:1), and the wordmark's accessible name didn't contain its visible text. |
| Accessibility | axe: the word-reading highlight dimmed unread words to 1.75:1. |
| Accessibility | Manual review: multi-line headings ran words together for screen readers ("The pathso far.", "EagleLabs"). |
| Accessibility | **Critical, manual review:** GSAP `autoAlpha` set `visibility: hidden` on not-yet-revealed content, removing it from the accessibility tree. The **h1 and most chapters were invisible to screen readers until scrolled to.** |
| SEO | Default Next.js favicon. No icons, Open Graph image, Twitter card, robots, sitemap, manifest, canonical or structured data. Title and description weren't the brief's. |
| Security | No security headers. `X-Powered-By: Next.js` exposed. No secrets in the repository; `npm audit`: 0 vulnerabilities. |
| Responsive | At 1280×720 and 1366×768 the pinned Work showcase was taller than the screen. |
| Code | Dead exports (`visibleItems`, `allSkills`) and an unused `profile.summary`. |
| Analytics | None present, none added. |

## A. Performance: before and after

Lighthouse, same container, same server:

| | Before | After |
| --- | --- | --- |
| **Mobile (simulated)** performance | 58 | **64 / 71 / 65** (3 valid runs; a 4th failed with a Lighthouse tracing error, `NO_NAVSTART`, and was re-run) |
| Mobile TBT | 18,170 ms | **840–1,040 ms** |
| Mobile speed index | 8.6 s | **3.7–3.8 s** |
| Mobile CLS | 0 | **0** |
| **Mobile (applied throttling)** performance | not measured | **63 / 64**, LCP **2.1–2.2 s**, TBT 2.3–2.5 s, CLS 0 |
| **Desktop** performance | 61 | **80 / 83 / 85 / 86** |
| Desktop TBT | 34,560 ms | **290–360 ms** |
| Desktop LCP | 0.8 s | **0.8–1.0 s** |
| Desktop speed index | 3.4 s | **1.5–1.7 s** |
| Accessibility (mobile / desktop) | 100 / 96 | **100 / 100** |
| Best practices / SEO | 100 / 100 | **100 / 100** |

**What changed:**
1. **Hardware-only WebGL.** `supportsWebGL()` now requires a hardware-accelerated context: it uses
   `failIfMajorPerformanceCaveat`, and rejects renderer names that match software implementations (SwiftShader,
   llvmpipe and similar). Software renderers get the static poster of the object, which loads with high priority.
   `?webgl=force` and `?webgl=off` are available for QA. Visitors with a real GPU are unaffected.
2. **Earlier, unchanged-looking intro.**
   - First-visit preloader minimum 900 → 450 ms.
   - The hero text starts as the curtain begins to lift (0.55 → 0.3 s).
   - The line rise is 1.6 → 1.15 s.
   - The preloader no longer waits for window `load`.
3. **Fewer full re-layouts.** No duplicate `load` refresh; a font refresh only if fonts arrive after the preloader's cap.
   The Phase 4 restoration/deep-link logic now re-applies on refresh instead of waiting.
4. **Images.**
   - Portrait `sizes` matches its real frame (`min(90vw, 24rem)` on phones; measured 28–29vw on desktop).
   - A 480 px variant was added to `imageSizes`.
   - Lighthouse's responsive-images and image-delivery audits now pass.

**Not changed, deliberately:** the 3D scene itself (geometry, materials, draw calls), the scrolling architecture and
the cinematic preloader.

## B. Core Web Vitals (measured)

| Metric | Target | Measured | How |
| --- | --- | --- | --- |
| **LCP** | ≤ 2.5 s | **0.81–0.85 s** | Real `largest-contentful-paint` entries, Moto G4 profile, 4× CPU throttling. LCP = the hero line "what comes". |
| | | **2.1–2.2 s** | Lighthouse mobile, applied throttling |
| | | **0.8–1.0 s** | Lighthouse desktop |
| | | 2.9–4.2 s | Lighthouse mobile *simulated*. Lantern estimates LCP from the main-thread task graph; it disagrees with the two direct measurements above. |
| **INP** | ≤ 200 ms | Desktop: worst **136 ms** (open project details). Phone (4× CPU): worst **184 ms** (menu → chapter cut). | Event Timing API on real interactions: open/close menu, menu cut, open/close details, copy email, rail click |
| **CLS** | ≤ 0.1 | **0–0.009** | Lighthouse, every run |

**Limitations:**
- Lab data from a CPU-only container. Field data (CrUX) only exists after launch.
- Simulated mobile LCP stays above target because of about 0.85–1 s of main-thread work: React hydration and GSAP
  building the timelines for eight chapters.
- The cinematic preloader intentionally delays visual completeness, which shows up in speed index.

## C. SEO

- **Title:** "Caleb Wondwossen | Developer, Founder & Creative Technologist".
- **Description:** the brief's text. Also `applicationName`, `authors`, `creator`, and `formatDetection` off.
- **Open Graph:** `profile` type, site name, title, description, locale, first and last name. A 1200×630 share image
  (`app/opengraph-image.jpg`, 57 KB) set in the site's own typefaces over the real hero render, with alt text.
  **Twitter:** `summary_large_image`.
- **Icons:** a custom "C." monogram as `icon.svg`, a multi-size `favicon.ico` (16/32/48) and `apple-icon.png`
  (180×180), replacing the Next.js default. Plus a web app **manifest**.
- **robots.txt:** allows all. **sitemap.xml:** valid. Both add absolute URLs (`Sitemap:` and `Host:`, the page URL)
  **only when the domain is known**.
- **Canonical:** `alternates.canonical` with `metadataBase` from `SITE_URL`, falling back to Vercel's
  `VERCEL_PROJECT_PRODUCTION_URL`. **No domain is hardcoded.** Verified with a stand-in `SITE_URL=https://example.com`
  build (canonical, absolute `og:image`, robots `Sitemap`/`Host`, sitemap `<loc>`, absolute JSON-LD URLs), then
  rebuilt without it.
- **JSON-LD** (`lib/seo/jsonLd.ts`):
  - **Person:** name, job title, short description, email, home country Ethiopia, and `sameAs` the five verified
    profiles. URL and image only when the domain is set.
  - **Organization:** Eagle Labs with its slogan and the Person as `founder`.
  - Nothing else: no ratings, reviews, awards, employers, dates or size.
  - `<` is escaped inside the script.
- **Headings and crawlability:** one h1, h2 per chapter, h3 within. Every heading is now in the accessibility tree
  before scrolling, and multi-line headings are spaced properly. Navigation is plain `<a href="#…">`, so it works
  without JavaScript.

## D. Accessibility (target WCAG 2.2 AA)

**Fixed:**

| Issue | Fix |
| --- | --- |
| Content hidden from assistive tech until scrolled (`autoAlpha` → `visibility: hidden`) | All entrance animations use `opacity`. Overlays (menu, dialog, preloader, cursor) still truly hide. Verified: all 25 headings, including the h1, and all contact links are exposed at the top of the page. |
| Faded content could receive invisible keyboard focus | `[style*="opacity: 0"]:focus-within { opacity: 1 }`. Verified: focused hidden link at effective opacity 1.0. |
| Words run together in multi-line headings | Real spaces between visual lines: "The path so far.", "Eagle Labs", "Let's build what comes next." |
| Dimmed states at 2.7:1 | Only large titles dim (Journey); Work dims covers, not text. |
| Reading highlight at 1.75:1 | Unread words now at 55% opacity, which is 5.5:1. |
| Wordmark accessible name ≠ visible text | Visible text is part of the name, with screen-reader-only context. |

**Verified:**
- **axe-core 4.11, WCAG 2 A/AA, 2.1 A/AA, 2.2 AA and best practices:** **0 violations** in six states (desktop, menu
  open, project dialog open, phone, reduced motion, no WebGL).
- **Lighthouse accessibility:** 100 on mobile and desktop.
- **JavaScript disabled:** no preloader, every chapter and all text visible, no hidden text.
- **Keyboard and focus management:** covered by the Phase 1–4 suites, which all still pass.

**Not machine-checkable:** outlined display text uses a translucent stroke whose contrast tools can't measure; it's
used only on large display words that repeat or complete a visible phrase.

## E. Security

**Added** (production only; the dev server needs `eval` for hot reload):
- **Content Security Policy:**
  - `default-src 'self'`; `script-src 'self' 'unsafe-inline'`; `style-src 'self' 'unsafe-inline'`;
  - `img-src 'self' blob: data:`; `font-src 'self'`; `connect-src 'self'`;
  - `media-src`, `object-src` and `frame-src 'none'`;
  - `base-uri` and `form-action 'self'`; `frame-ancestors 'none'`; `upgrade-insecure-requests`.
- **Other headers:** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`,
  `Referrer-Policy: strict-origin-when-cross-origin`, `Cross-Origin-Opener-Policy: same-origin`, a restrictive
  `Permissions-Policy` (camera, microphone, geolocation, payment, USB, topics off), and HSTS (2 years, no `preload`).
- **`poweredByHeader: false`.**
- **Verified:** headers present on `next start`, and no CSP violations in any browser test.

**Reviewed:**
- `npm audit`: **0 vulnerabilities** (production and dev).
- No `.env` or secret files tracked; no credential-like strings in `src`. `.env*` is git-ignored, with an exception for
  the new `.env.example`, which documents only the public `SITE_URL`.
- Only one `dangerouslySetInnerHTML`: the JSON-LD, built from our own data and escaped.
- All external links are `target="_blank"` with `rel="noreferrer"`.
- **No third-party scripts, fonts or connections at all.**

**Remaining risks:**
- `'unsafe-inline'` for scripts is required because the page is statically generated. Nonces would make every request
  dynamic, and Next's SRI option is experimental. Exposure is low: there's no user input or third-party content.
- `?debug3d` exposes the renderer and hero state on `window` for QA. It holds no secrets.

## F. Responsive testing

Measured at every scroll position: horizontal overflow, elements past the viewport edge, text under 10 px, and console
errors.

| Device | Size | Overflow | Text < 10 px | Errors | Pins |
| --- | --- | --- | --- | --- | --- |
| Small phone | 320×640 | 0 | none | 0 | 0 |
| Phone (iPhone 13) | 390×844 | 0 | none | 0 | 0 |
| Large phone (iPhone 14 Pro Max) | 430×932 | 0 | none | 0 | 0 |
| Tablet | 834×1194 | 0 | none | 0 | 1 |
| Laptop | 1280×720 | 0 | none | 0 | 3 |
| Desktop | 1920×1080 | 0 | none | 0 | 3 |

- **Fixed:** at 1280×720 and 1366×768 the pinned Work showcase was taller than the screen. It now uses
  `justify-content: safe center`, covers sized by viewport height (32 / 25 / 21 svh), and a tighter heading; on screens
  ≤ 760 px tall the descriptive sentence becomes screen-reader-only. Verified to fit at 1280×720, 1366×768 and
  1440×900.
- **Device-dependent behaviour (Phases 2–4, re-verified):** phones scroll naturally with the low 3D tier, tablets pin
  only the hero, and desktop gets the full experience.

## G. Code quality and dependencies

- **Dependencies:** no packages added, removed or upgraded (7 runtime deps, all used). Lockfile untouched. Lighthouse
  and axe ran from the scratchpad, not the project. The new axe test documents its tooling instead of adding it.
- **Dead code removed:** `visibleItems`, `allSkills`, `profile.summary`.
- **New modules:**
  - `lib/seo/site.ts`: site URL resolution and SEO copy;
  - `lib/seo/jsonLd.ts`: structured data.
- **Lifecycle:** StrictMode double-mount and resize desktop → phone → desktop gives pins 3 → 0 → 3, one Lenis instance,
  identical page height, and **no console warnings**.
- **Not changed:** about 13 KiB of polyfills inside Next's own framework chunk (targets are already Next's modern
  defaults: Chrome/Edge/Firefox 111+, Safari 16.4+). DOM size is about 1,280 elements.

## H. Files

**New**

- `src/app/icon.svg`, `src/app/apple-icon.png`, `src/app/opengraph-image.jpg`, `src/app/opengraph-image.alt.txt`
- `src/app/robots.ts`, `src/app/sitemap.ts`, `src/app/manifest.ts`
- `src/lib/seo/site.ts`, `src/lib/seo/jsonLd.ts`
- `.env.example`
- `tests/phase5.e2e.mjs`, `tests/a11y.axe.mjs`, `docs/PHASE5_REPORT.md`

**Modified**

| File | Change |
| --- | --- |
| `next.config.ts` | Security headers, `poweredByHeader`, `images.imageSizes` |
| `src/app/favicon.ico` | Replaced the Next default |
| `src/app/layout.tsx` | Metadata, JSON-LD |
| `src/lib/utils/webgl.ts` | Hardware-only WebGL |
| `src/components/ui/Preloader.tsx` | Timing, no `load` wait |
| `src/components/motion/SmoothScroll.tsx` | Fewer refreshes, refresh counter in debug mode |
| `src/components/three/SceneFallback.tsx` | Poster priority |
| `src/chapters/Arrival/ArrivalAnimations.ts`, `src/chapters/Arrival/ArrivalContent.tsx` | `opacity`, timing, spacing |
| `src/components/motion/Reveal.tsx`, `src/lib/animations/scenes.ts` | `opacity` |
| `src/components/motion/SplitReveal.tsx` | AA-safe highlight |
| `src/components/layout/ChapterHeading.tsx`, `src/chapters/Identity/Identity.tsx`, `src/chapters/Vision/Vision.tsx`, `src/chapters/Connection/Connection.tsx` | Heading spacing |
| `src/chapters/Journey/Milestone.tsx`, `src/chapters/Work/ProjectPanel.tsx` | Contrast-safe dimming |
| `src/chapters/Work/Work.tsx`, `src/components/motion/HorizontalTrack.tsx` | Short-viewport fit |
| `src/components/navigation/Navbar.tsx` | Accessible name |
| `src/app/globals.css` | Focus guard for faded content |
| `src/data/site.ts`, `src/data/skills.ts`, `src/data/profile.ts` | Dead code |
| `tests/phase1.e2e.mjs`, `tests/phase2.e2e.mjs`, `tests/phase4.e2e.mjs` | `?webgl=force` where a live scene is needed; AA-safe highlight check |
| `.gitignore` | Allow `.env.example` |
| `README.md` | Phase 5 notes |

**Removed:** nothing.

## Tests executed (final run, this code)

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | Pass |
| `npx eslint` | Pass, 0 problems |
| `npm run build` | Pass. Static routes: `/`, `/apple-icon.png`, `/icon.svg`, `/manifest.webmanifest`, `/opengraph-image.jpg`, `/robots.txt`, `/sitemap.xml` |
| `npm audit` | 0 vulnerabilities |
| `node tests/phase5.e2e.mjs` (new) | **33 / 33**: headers, metadata, icons and their content types, robots, sitemap, JSON-LD, every image loaded and with alt text, no failed requests, anchors, external-link safety, confirmed email, accessibility tree, poster fallback, no console or CSP errors |
| `node tests/a11y.axe.mjs` (new) | **0 violations**, 6 states |
| `node tests/phase1.e2e.mjs` … `phase4.e2e.mjs` | **38/38, 30/30, 29/29, 36/36** |
| `node tests/lifecycle.e2e.mjs` (dev) | Pass, no console warnings |
| Lighthouse | 12 runs total (mobile simulated and applied, desktop); results above. One run failed with a tracing error and was re-run. |
| Event Timing INP script, LCP observer, CPU profile, responsive sweep | Results above |

## I. Remaining requirements

**External configuration (yours):**
1. **Domain:** set `SITE_URL=https://<domain>` in the host's environment (or rely on Vercel's production URL). This
   turns on the canonical, sitemap entries and absolute share URLs.
2. **Search Console and Bing Webmaster verification** after launch: submit `/sitemap.xml`.
3. **Approve deployment** (Phase 6). Nothing was deployed.

**Content from Caleb:**
1. The exact year for Grade 9.
2. Academy screenshots (placeholder preserved).
3. His personal philosophy (placeholder preserved).
4. Decide whether to launch with `SHOW_PLACEHOLDERS = true` or `false` (`src/data/site.ts`).

**Can't verify from this container:**
- Opening LinkedIn, Telegram, Instagram and TikTok profile pages (blocked by the network policy). The URLs are exactly
  as supplied and asserted by tests.
- Real-device behaviour (iOS Safari, Android, Firefox).
- Real-GPU frame rates.

**Known, accepted:**
- Simulated mobile LCP above target (direct measurements are within target).
- `'unsafe-inline'` in the CSP.
- About 13 KiB of framework polyfills.
- About 1,280 DOM nodes.

## J. Phase 6 readiness

**Ready for launch preparation, with conditions.** The code builds cleanly, every automated suite passes, the security
headers and SEO are in place, and there are no known critical or high-priority issues left in the code.

Phase 6 should start with:
1. merging `phase-4` and `phase-5` into `main`;
2. choosing the domain and setting `SITE_URL`;
3. a preview deployment, once you authorise it;
4. a real-device pass and a field-data check;
5. deciding how to present the remaining placeholders.
