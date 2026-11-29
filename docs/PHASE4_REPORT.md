# Phase 4 — Advanced Interactions & Cinematic Polish: delivery report

Built on branch `phase-4`, on top of `main` (Phases 1–3 and Caleb's content update).

## Audit summary

- **Production build:** passing before any change.
- **Infrastructure reused, not duplicated:**
  - one Lenis instance (driven by GSAP's ticker);
  - GSAP registered once (`lib/animations/gsap.ts`; SplitText is now registered there too);
  - the `useMotion` (matchMedia) lifecycle;
  - the scene registry, `scrollState` and `heroState`.
- **Gaps found:**
  - no custom cursor;
  - menu navigation scrolled through every pinned scene in between;
  - no per-chapter progress;
  - project covers weren't interactive;
  - no copy-email;
  - browser scroll restoration broken by pin spacing;
  - two separate IntersectionObservers for the active chapter;
  - inconsistent press and disabled states.

## A. Completed interactions

| Area | Interaction |
| --- | --- |
| Menu | **Cinematic cut**: picking a chapter jumps there *behind the curtain*, then the curtain lifts on the destination (no scrubbing through pinned scenes). Chapter summaries. "You are here" marker. A large outlined index that follows the hovered or focused item. |
| Menu trigger | Rolling "Menu ↔ Close" label, morphing icon, press feedback, 44 px minimum target. |
| Phones | Compact "02 / 08" chapter marker beside the trigger. |
| Chapter rail (desktop) | Eight segments on the left edge, one per chapter. Each fills with progress *through that chapter* (pins included). The current one is wider and lit. Every segment is a link, with labels on hover and keyboard focus. |
| Custom cursor | A companion ring that trails the system cursor, which is **never hidden**. It grows over links and buttons, opens into a labelled pill ("View" on covers, "Open" on details buttons, "Write" on email, "Copy" and "Copied" on copy), shrinks on press, and hides over open dialogs and outside the window. |
| Typography | Masked character cascade on the **EAGLE LABS** wordmark and the **closing headline**. A word-by-word **reading highlight** on Caleb's first-person intro. Masked line rise on every chapter heading (from Phase 3). |
| Projects | Covers are the exploration control: click, Enter or tap opens the details. Hover previews the **real published screenshots** in turn. **Dot buttons** do the same for touch and keyboard. The cover image lifts and scales on hover. Off-centre panels in the horizontal showcase dim and recede (scale 0.97). |
| Project details | Focus returns to whichever control opened it (cover or button), and the page position is preserved exactly. The close button names its project for screen readers. |
| Chapter connection | **Ambient light**: one faint blue pool behind the whole page drifts to a new position for each chapter (CSS-only, registered custom properties). |
| 3D hero | The object **leans** a few degrees toward a fine pointer, and the **key light sweeps** with it so highlights travel across the facets. Both damped; no new geometry or draw calls. |
| Contact | **Copy email** with visible ("Copied") and announced (`role="status"`) feedback, plus a fallback message if the clipboard is unavailable. Icons nudge on hover and focus. A **return ring** fills with progress through the whole story. A **closing bookend**: the opening object, faint, behind the last line. |
| System | `.press` (scale 0.96 on press) on all controls. `Button` gains disabled and `aria-disabled` states. Focus rings everywhere. |
| Scroll | **Scroll restoration**: a reload returns to the same place, and is re-applied while ScrollTrigger finishes laying out pins, behind the preloader. A fresh visit with a `#hash` goes to the hash. |

**Sound:** deliberately not added. The brief prefers a silent, polished experience to unnecessary sound, and nothing here needed it.

## B. Navigation

- **Desktop:**
  - top bar: wordmark, live chapter indicator, rolling trigger;
  - the chapter rail;
  - the full-screen menu (2 columns, summaries, index preview);
  - choosing a chapter is a cut, not a long scroll: `scrollToTarget(id, { immediate: true })` under the curtain, then the
    curtain reverses and focus moves to the chapter.
- **Tablet:** the same menu. No rail (below 1024 px). Touch-friendly targets.
- **Phone:** compact "NN / 08" marker plus trigger, and a single-column menu.
- **Accessibility (all sizes):** `role="dialog"` with `aria-modal`, Escape closes, Tab is trapped, the page behind is
  `inert`, focus returns to the trigger (or the chosen chapter), and `aria-current="location"` marks the current
  chapter in both the menu and the rail.
- **One engine:** every jump uses the existing `scrollToTarget`/`scrollToPosition` through the single Lenis instance.
  The active chapter now comes from **one shared IntersectionObserver** (a `useSyncExternalStore` store) used by the
  navbar, rail and ambient light.

## C. Animation improvements

- **A consistent language with per-chapter personality:**
  - hero hand-off → Identity fill and reading highlight → Journey sticky marker → Work wipes, previews and depth →
    Arsenal stagger → Vision tone shift and character cascade → Beyond's slow rise → Connection cascade and bookend;
  - the ambient light threads them together.
- **Selective SplitText:** three moments only. `autoSplit` re-splits after font loads and resizes, so the split text
  wraps exactly like the plain text and the layout never jumps. Headings keep an `aria-label`, and split paragraphs
  stay plain words.
- **Simple states in CSS** (cursor states, press, rail labels, ambient light); GSAP only for coordinated or
  scroll-linked motion. Everything still runs through `useMotion`, which rebuilds per breakpoint and reverts on unmount.

## D. Project experience

- **`ProjectPreview`** (client): the real screenshots stacked and cross-fading, cycling every 1.6 s while hovered with
  a fine pointer (never under reduced motion).
  - Dot buttons with `aria-pressed` and "Show image N of M" labels give touch and keyboard users the same control.
  - The whole cover is a button (`aria-haspopup="dialog"`) opening that project's details.
- **`ProjectCoverButton`:** the same for covers without screenshots (the Academy placeholder).
- **`openProjectDetails(slug)`:** a small opener registry, so any control can open a project's dialog without
  duplicating it.
- **Horizontal track:** keyboard focus only re-centres a panel when the focused element is actually off-screen, so
  closing a dialog no longer moves the page.
- **Content:** still entirely in `src/data/projects.ts`. Only real screenshots are shown; no new claims.

## E. Accessibility

- Every new control is a real `<button>` or `<a>` with an accessible name. Dots: `aria-pressed`. Cover:
  "View details of …". Close: "Close … details". Copy feedback: `role="status"`.
- Nothing is hover-only: previews have dots, rail labels appear on focus, and cursor labels are decorative.
- **Custom cursor:** `aria-hidden`, `pointer-events: none`, and the system cursor stays visible. It's off on touch
  devices, coarse pointers and under reduced motion.
- **Reduced motion:**
  - no cursor, no text splitting, no preview auto-cycling, no ambient transition;
  - instant menu fade;
  - native scrolling (Phase 1);
  - every piece of content readable.
- **Keyboard:** Tab reaches the rail, covers, dots, details, copy and return. Enter or Space opens covers, Escape
  closes dialogs and the menu, and focus is managed on every overlay.

## F. Performance

- **Cursor:** one fixed element moved with `gsap.quickTo`, one passive `pointermove` listener, and no React state.
- **Shared active-chapter store:** one observer instead of one per consumer, so the navbar, rail and ambient light
  re-render only when the chapter changes.
- **Rail:** eight ScrollTriggers writing `scaleY` through `quickSetter` (`refreshPriority: -1`, so they measure after
  the pins). **Return ring:** writes an SVG attribute from `scrollState`, no React renders.
- **Ambient light:** CSS transitions on registered custom properties; no JavaScript per frame.
- **3D:** the lean and key-light sweep reuse the existing per-frame loop, with zero new allocations, geometry or draw
  calls. Phase 2's GPU memory and shader-program stability tests still pass.
- **Bundle:** initial JS went from about 233 KB to **250 KB gzipped**, mostly SplitText. three.js stays lazy.
- **Remaining bottleneck:** the hero's glass refraction pass on high-tier GPUs (Phase 2). It's tiered, and the adaptive
  pixel ratio guards it.

## G. Testing (commands actually run)

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | Pass |
| `npx eslint` | Pass, 0 problems |
| `npm run build` | Pass |
| `node tests/phase4.e2e.mjs http://localhost:3100 …` (new) | **36 / 36** |
| `node tests/phase3.e2e.mjs …` | **29 / 29** |
| `node tests/phase2.e2e.mjs …` | **30 / 30** |
| `node tests/phase1.e2e.mjs …` | **38 / 38** |
| `node tests/lifecycle.e2e.mjs http://localhost:3200/` (dev, StrictMode, resize desktop → phone → desktop) | Pass: pins 3 → 0 → 3, one Lenis root, identical height. No GSAP warnings (two empty-target warnings found and fixed) |

The Phase 4 suite covers:

- **Cursor:** the ring is active and never intercepts input, the system cursor stays visible, link and "View" states
  work, and the ring hides over dialogs.
- **Hero:** pointer input reaches the 3D rig.
- **Menu:** summaries, "you are here", the index preview, and the instant cut, which lands at the chapter top with hash
  and focus.
- **Rail:** 8 links, the current one marked, per-chapter fill (done / partial / not started), and navigation.
- **Ambient light:** follows the chapter.
- **Projects:** hover preview cycles, dots select, the cover opens details, Escape returns focus to the cover without
  moving the page, and Enter works from the keyboard.
- **Typography:** the split wordmark keeps its label; the reading highlight brightens 0.22 → 1.0.
- **Contact:** copy-email (clipboard content, visible and announced feedback), the return ring at 100%, and GitHub and
  LinkedIn present.
- **Scroll restoration:** exact after reload.
- **Phone:** no cursor, no rail, compact marker, no overflow, dots by tap, cover tap, menu cut.
- **Tablet (touch):** no cursor, one pin, no rail.
- **Reduced motion:** no cursor, no splitting, no auto-cycling.
- **Console:** zero errors in every mode.

**Bugs found by testing and fixed:**

- the ambient light reused `data-chapter` and broke chapter discovery;
- the cursor's on-flag on `<html>` read as a label;
- focus returning from a dialog re-centred the track and moved the page;
- Lenis clamped programmatic jumps to a stale height;
- restoration and deep links ran before ScrollTrigger's post-load layout;
- a reload preferred the URL hash over the saved position;
- the rolling menu label overshot;
- the email wrapped mid-word at the new size;
- the rail's always-on label clashed with the Journey's own counter.

## H. Files

**New**

- `src/components/navigation/ChapterRail.tsx`
- `src/components/ui/Cursor.tsx`
- `src/components/layout/AmbientLight.tsx`
- `src/components/motion/SplitReveal.tsx`
- `src/chapters/Work/ProjectPreview.tsx`, `src/chapters/Work/ProjectCoverButton.tsx`
- `src/chapters/Connection/CopyEmail.tsx`, `src/chapters/Connection/ReturnToOrigin.tsx`
- `src/lib/scroll/restoration.ts`
- `tests/phase4.e2e.mjs`, `docs/PHASE4_REPORT.md`

**Modified**

| File | Change |
| --- | --- |
| `src/data/navigation.ts` | Chapter summaries |
| `src/hooks/useActiveChapter.ts` | Shared store |
| `src/components/navigation/Navbar.tsx` | Rolling label, phone marker |
| `src/components/navigation/MenuOverlay.tsx` | Cut navigation, summaries, preview |
| `src/components/layout/SiteShell.tsx` | Rail, cursor, ambient light |
| `src/components/content/ProjectDetails.tsx` | Opener registry, focus return |
| `src/chapters/Work/ProjectMedia.tsx`, `src/chapters/Work/ProjectPanel.tsx` | Interactive covers, depth |
| `src/chapters/Connection/Connection.tsx` | Copy, ring, icons, bookend |
| `src/chapters/Vision/Vision.tsx`, `src/chapters/Identity/Identity.tsx` | SplitText moments |
| `src/components/three/HeroObject.tsx`, `src/components/three/HeroLighting.tsx` | Lean, light sweep |
| `src/components/motion/HorizontalTrack.tsx` | Focus re-centre only when off-screen |
| `src/components/motion/Reveal.tsx` | No empty-target tweens |
| `src/components/motion/SmoothScroll.tsx` | Restoration takeover, Lenis re-measure on refresh |
| `src/components/ui/Preloader.tsx` | Waits for window load; reload-vs-hash restore |
| `src/components/ui/Button.tsx` | Press, disabled |
| `src/lib/animations/gsap.ts` | SplitText registration |
| `src/app/globals.css` | Cursor, press, ambient |
| `tests/phase3.e2e.mjs` | Unambiguous details-button selector |

**Removed:** nothing.

## I. Remaining issues before Phase 5

1. **No real-device or real-browser pass yet.** Test on an actual iPhone (Safari), an Android phone, a touch laptop and
   Firefox. `@property` needs Safari 16.4+ and Firefox 128+; older browsers simply don't animate the ambient light.
2. **Tune timings on a real GPU.** Hero damping and preview cycling were judged in software rendering (about 2.5 fps
   here).
3. **Open content:** the exact year for Grade 9, Academy screenshots, and Caleb's personal philosophy.
4. **Merge** `phase-4` into `main` once reviewed, and connect a deployment preview so each phase can be checked online.
