# Phase 3 — The Story & Experience: delivery report

## Audit, before any change

- **Stack:** Next.js 16.4 App Router (Turbopack) · React 19.3 · TypeScript · Tailwind 4 · GSAP 3.15 + ScrollTrigger ·
  Lenis 1.3 · three 0.187 + React Three Fiber 9.8.
- **Starting state:** the Phase 1 and Phase 2 commits, clean tree, production build passing.
- **Infrastructure reused unchanged:**
  - one Lenis instance (`SmoothScroll`), driven by GSAP's ticker;
  - GSAP registered once (`lib/animations/gsap.ts`);
  - `useMotion` (gsap.matchMedia lifecycle);
  - the scene registry with `ChapterWrapper`, `HorizontalTrack`, `Reveal`;
  - the `scrollState` and `heroState` buses;
  - the Phase 2 hero, untouched apart from one hand-off tween.
- **What needed work:** chapters 02–08 were still Phase 1 placeholders, and all content lived in one `profile.ts`.
- **New facts found:**
  - 12 real images embedded in Caleb's published Eagle Labs site: the HUMS website, the Exam Portal landing page, the
    Bethel bot, and a code photo;
  - verified stacks and features from the public `Exam-portal` and `eagle-labs-academy` READMEs and `package.json` files.

## A. Completed work, chapter by chapter

| # | Chapter | What it is now |
| --- | --- | --- |
| 01 | **The Arrival** | The Phase 2 hero, unchanged. New: a scrubbed **hand-off** — as Identity rises, the 3D backdrop fades, pulls back and drifts up, the core light dims, and the outro clears. |
| 02 | **The Identity** | Editorial introduction. **Pinned on desktop:** "Turning ideas / into digital / experiences." fills line by line from outline to solid, a portrait frame wipes open, and a facts strip settles (Based in Ethiopia · Started programming: Grade 9 · Founder of Eagle Labs · Works across Software · AI · Education). Then a two-paragraph intro (facts only), a personal-story placeholder, and a typographic equation: **Technology + Creativity + Problem-solving = Digital experiences.** |
| 03 | **The Journey** | Six milestones, from "First lines of code (Grade 9)" to "Eagle Labs Academy (Now)". **Desktop:** a sticky giant marker (01–06, period and title) mirrors the milestone being read, the timeline spine draws with scroll, and later steps dim until reached. **Phones:** one column, with each step carrying its own large number. Milestones link to their projects. |
| 04 | **The Work** | The centrepiece: five projects as editorial spreads with **real published screenshots** (Exam Portal, HUMS website, Bethel bot, Beginner Python) and a marked placeholder for the Academy. **Desktop:** pinned horizontal showcase; each cover wipes open as it slides in; covers drift inside their frames; a live "04 / 05 — Bethel Ordering Bot" counter; projects off-centre dim. **Every project:** a "View details" dialog (verified features, stack, all images, a links slot). Each project is linkable as `#project-<slug>`. |
| 05 | **The Arsenal** | Four groups named after the Eagle Labs verbs: Build (languages and web), Solve (AI and automation), Create (interfaces, motion, scriptwriting), Share (teaching). An **evidence matrix** (capabilities × projects) marks where each skill is actually used, with no ratings or percentages. It states plainly that AI integration has no listed project yet. Ends with a "Learning now" placeholder. |
| 06 | **The Vision** | Eagle Labs as its own world: the page **deepens to navy** while it's on screen. "EAGLE / LABS" wordmark, the published statement plus the long-term aim, Build. Solve. Launch. drifting at three depths, then **three directions** (Education · Software · Artificial intelligence) joined by a connector line that draws with scroll. Each direction links to Caleb's own projects. |
| 07 | **Beyond the Screen** | The quiet chapter: no pin, slower motion, more space. His published principles rise line by line, six threads surface one at a time, a soft light warms as you read, and "In his words" holds placeholders for his own note and interests. |
| 08 | **The Connection** | The closing line answers the hero: **"Let's build what comes next."** Verified channels (email, Telegram, Instagram, TikTok, all from his site); GitHub and LinkedIn as placeholders; a **"Return to the origin"** control back to the hero. The footer now has a large wordmark, all eight chapters, roles and philosophy. |

## B. Architecture

### Content configuration (`src/data/`)

Presentation never hard-codes copy.

| File | Holds |
| --- | --- |
| `site.ts` | `SHOW_PLACEHOLDERS` switch, the `placeholder()` helper and the `Editable<T>` type |
| `profile.ts` | Personal information and Identity chapter content |
| `journey.ts` | Timeline milestones |
| `projects.ts` | Projects: summary, context, verified features and stack, `skills` (feeds the matrix), images, links, tone |
| `skills.ts` | Capability groups and the "learning now" slot |
| `eagleLabs.ts` | Company statement, philosophy, three directions and the projects behind each |
| `beyond.ts` | Principles, threads and personal-note placeholders |
| `socials.ts` | Contact channels (verified or placeholder) and closing copy |
| `navigation.ts` | The eight chapters (unchanged) |

Unknown content is written as `placeholder("…")`. While `SHOW_PLACEHOLDERS = true`, each renders as a dashed
"+ Add: …" chip; set it to `false` and every unfilled slot disappears cleanly.

### New reusable components

| Component | Role |
| --- | --- |
| `components/layout/ChapterHeading.tsx` | Shared chapter opening (label → hairline → masked headline lines → aside) |
| `components/content/Editable.tsx` | `Editable` / `PlaceholderChip`: render real content or a marked placeholder |
| `components/content/ProjectDetails.tsx` | Accessible project dialog (native `<dialog>`) |
| `chapters/Journey/Milestone.tsx` | Timeline milestone |
| `chapters/Work/ProjectPanel.tsx`, `ProjectMedia.tsx`, `ProjectDetailsContent.tsx` | Project spread, cover/placeholder, detail view |
| `chapters/Arsenal/SkillMatrix.tsx` | Evidence matrix (table on tablet and desktop, list on phones) |

The Eagle Labs presentation lives in `chapters/Vision/Vision.tsx`, driven by `data/eagleLabs.ts`, and the contact
section in `chapters/Connection/Connection.tsx`, driven by `data/socials.ts`.

### Extended infrastructure

- **`Reveal`:** adds a `lines` variant, the signature heading entrance.
- **`HorizontalTrack`:** adds cover wipes (`data-track-reveal`), the live counter (`data-counter-*`), dimming of the
  non-current item, and a scroll resolver.
- **`scrollTo.ts`:** adds `registerScrollResolver`, so any `#link` to an element inside the pinned horizontal track
  scrolls to the right place in the sequence instead of the section's top.

No new dependencies. The images were optimised to WebP (25–75 KB each) and are served through `next/image`.

## C. Animation system

- **One shared opening for every chapter:** label, then a hairline draws, then headline lines rise from masks
  (`.line-mask`), then supporting copy fades. Each chapter then has its own move: a fill, a sticky counter, a wipe, a
  matrix, a tone shift, a slow rise.
- **Pinned sections:** the hero (desktop and tablet; Phase 2), Identity (desktop only, 1.6 viewports), and Work's
  horizontal track (desktop only, as long as the track is wide). Nothing else pins, so there are no long forced scrolls.
- **Horizontal showcase:** the vertical scroll drives the track. Cover wipes and parallax use `containerAnimation`.
  Keyboard focus and `#project-…` links both resolve to the right point in the sequence.
- **Scroll-linked transformations:** the hero hand-off, the Identity fills, the Journey spine, the Vision tone and
  connector, and the Beyond light.
- **State versus motion:** the Journey marker updates under reduced motion too, because it reflects state, not
  decoration.
- **Lifecycle:** everything runs through `useMotion` (matchMedia scope) and is rebuilt per breakpoint or motion
  preference, then reverted on unmount (verified under React StrictMode).

## D. Responsive behaviour

| | Desktop (≥1024) | Tablet (768–1023) | Phone (<768) |
| --- | --- | --- | --- |
| Hero | Pinned, 5 stages, high 3D tier | Pinned (shorter), medium tier | Natural scroll, low tier |
| Identity | Pinned fill sequence | Entrance reveals, no pin | Entrance reveals, no pin |
| Journey | Sticky marker + spine | Single column | Single column, per-step numbers |
| Work | Pinned horizontal + counter | Two-column grid | Vertical spreads |
| Arsenal | Matrix table | Matrix table | Per-capability project chips |
| Vision / Beyond | Parallax + tone shift | Same, lighter parallax | Same, halved parallax |
| Details dialog | Side sheet (max 48rem) | Side sheet | Full screen |

Tablets get exactly one pin (the hero) and no horizontal scrolling. All layouts were tested in a real browser at
1440×900, 834×1112 and iPhone 13 (390×844), with zero horizontal overflow.

## E. Testing (commands actually run, with results)

| Command | Result |
| --- | --- |
| `npx tsc --noEmit` | Pass |
| `npx eslint` | Pass, 0 problems |
| `npm run build` | Pass, `/` static |
| `node tests/phase3.e2e.mjs http://localhost:3100 …` (new) | **26 / 26** |
| `node tests/phase2.e2e.mjs …` (3D hero regression) | **30 / 30** |
| `node tests/phase1.e2e.mjs …` (foundation regression) | **38 / 38** |
| `node tests/lifecycle.e2e.mjs http://localhost:3200/` (dev server, StrictMode, resize desktop → mobile → desktop) | Pass: pins 3 → 0 → 3, one Lenis root, identical page height |
| Visual walk-through (17 desktop + 17 phone screenshots, dialogs) | Reviewed; fixed an email wrapping mid-word on phones and the placeholder wording |

The Phase 3 suite covers:

- every chapter heading, the pin count, a single Lenis instance, no overflow, and marked placeholders;
- the hero → Identity hand-off, the pinned Identity fill, and the Journey sticky counter (also under reduced motion);
- the Work live counter, loaded screenshots, and the details dialog: open, focus inside, scroll paused, Escape closes,
  focus returns, scroll resumes;
- the Journey → Academy deep link landing inside the horizontal track;
- the Arsenal matrix (desktop) and list (phone), and the Vision tone shift;
- verified email plus GitHub/LinkedIn placeholders, and return-to-origin;
- tablet: one pin; phone: no pins, a full-width dialog; reduced motion: everything visible;
- zero console errors everywhere.

Two test expectations were updated because the design changed on purpose: Identity no longer pins on tablet, and the
pinned element is now the Identity stage. One Phase 1 regression check was repointed at the new hero markup.

**Not covered here:** real devices and Safari or Firefox, screen-reader passes (only semantics and focus were checked
programmatically), and Lighthouse.

## F. Missing content (every placeholder)

Shown as "+ Add: …" chips until filled (all in `src/data/`):

1. **Portrait photo** (4:5, ≥1200 px tall): `profile.ts → identityContent.portrait`
2. **Personal story** in Caleb's words: `profile.ts → identityContent.story`
3. **Journey dates** for: full-stack work, founding Eagle Labs, the HUMS projects, the Python lessons (`journey.ts`).
   Also confirm the milestone **order**.
4. **Academy screenshots**, once it's live: `projects.ts`
5. **Project links** (live URL or repo) for any project that can be public: `projects.ts → links`.
   Public repos exist for the Exam Portal, the Academy and the HUMS site; say the word to add them.
6. **What Caleb is learning now:** `skills.ts → learningNow`
7. **An AI project** (fills the AI row of the matrix and the AI direction in Vision): add it to `projects.ts`
8. **Personal note** and **interests** for Beyond the Screen: `beyond.ts`
9. **GitHub profile URL** and **LinkedIn profile URL:** `socials.ts`
10. **Confirm the email:** it currently uses the Eagle Labs address published on his site (`socials.ts`)

**Deliberately not used:** the classroom photo from the old site. It shows students' faces, so it needs explicit
consent.

## G. Files

**New**

- Data: `src/data/site.ts`, `journey.ts`, `skills.ts`, `eagleLabs.ts`, `beyond.ts`, `socials.ts`
- Components:
  - `src/components/content/Editable.tsx`, `ProjectDetails.tsx`
  - `src/components/layout/ChapterHeading.tsx`
  - `src/chapters/Journey/Milestone.tsx`
  - `src/chapters/Work/ProjectMedia.tsx`, `ProjectDetailsContent.tsx`
  - `src/chapters/Arsenal/SkillMatrix.tsx`
- Images: `public/work/exam-portal/1.webp`, `hums-website/1–4.webp`, `bethel-bot/1–3.webp`, `beginner-python/1.webp`
- Docs and tests: `tests/phase3.e2e.mjs`, `docs/PHASE3_REPORT.md`

**Modified**

| File | Change |
| --- | --- |
| `src/data/profile.ts` | Split: personal info and Identity content only |
| `src/data/projects.ts` | Verified detail, images, skills, tone |
| `src/chapters/Identity/Identity.tsx`, `Journey/Journey.tsx`, `Work/Work.tsx`, `Work/ProjectPanel.tsx`, `Arsenal/Arsenal.tsx`, `Vision/Vision.tsx`, `Beyond/Beyond.tsx`, `Connection/Connection.tsx` | Rebuilt |
| `src/chapters/Arrival/ArrivalAnimations.ts` | Hand-off tween only |
| `src/lib/animations/scenes.ts` | `identity`, `journey`, `vision`, `beyond` scenes rewritten |
| `src/components/motion/Reveal.tsx` | `lines` variant |
| `src/components/motion/HorizontalTrack.tsx` | Reveals, counter, resolver |
| `src/lib/scroll/scrollTo.ts` | Resolvers |
| `src/components/layout/SiteShell.tsx` | Footer |
| `src/app/globals.css` | Panel width |
| `tests/phase1.e2e.mjs` | Updated expectations |
| `README.md` | Phase 3 notes |

**Removed:** nothing. The old `arsenal`, `vision`, `principles` and `contact` exports moved out of `profile.ts` into
their own files.

## H. Readiness for Phase 4

Before Phase 4:

1. **Supply the placeholder content (section F)**, then set `SHOW_PLACEHOLDERS = false` for any public preview.
2. **Push the repository and deploy a preview.** Everything still lives only in this session's container.
3. **Do a real-device pass:** iPhone and mid-range Android (3D tier, hero pin length) and Safari (`<dialog>`,
   `svh` units, `backdrop-filter`).
4. **Confirm which project links may be public,** and add them.

The architecture is ready for case-study routes: projects are typed data with slugs, the details dialog is the natural
"preview" for a full page, and `loading.tsx`, Partial Prefetching and `next/image` are already in place.

---

## Content update: Caleb's content brief

Applied after Phase 3, from Caleb's content brief and supplied portrait.

| Area | Change |
| --- | --- |
| Portrait | Caleb's supplied photo, cropped 4:5 around the face, re-encoded to WebP (1200×1500, 99 KB) with all metadata stripped. Not retouched, not generated. `public/identity/caleb-wondwossen.webp` |
| Identity | Caleb's own introduction, verbatim and in first person, signed "— Caleb Wondwossen", replacing the third-person intro and the story placeholder |
| Journey | Exactly four milestones in chronological order: The Beginning (Grade 9; exact year marked to confirm) · First Projects (September 2025) · Eagle Labs (May 2026) · Eagle Labs Academy (August 2026). No days or extra achievements |
| Work | Public repository links in the details views: Exam Portal → `github.com/wondwossencaleb7575/Exam-portal`, Academy → `github.com/wondwossencaleb7575/eagle-labs-academy`. The Academy keeps a marked screenshot placeholder and is described as not live yet |
| Arsenal | "Learning now: AI Engineering, Prompt Engineering", labelled *in progress — not qualifications*. The AI row of the matrix says "Applied in teaching at Eagle Labs Academy — no standalone AI project yet" |
| Vision | The long-term goal, "to build Eagle Labs into one of the biggest technology companies in Ethiopia", is labelled as an ambition, not a claim. "Software development" is the second direction. The AI direction lists teaching AI-related classes (with Claude as a teaching tool, described as a tool, not a product) and current learning. BUILD. SOLVE. LAUNCH. is set in capitals |
| Beyond | "Off screen: Guitar · Keyboard". The personal philosophy stays a placeholder, to be added later |
| Connection | All six channels are real, each with a recognisable mark: email (preferred), GitHub, LinkedIn, Telegram, Instagram, TikTok. Marks are from Simple Icons (CC0); LinkedIn is a plain "in" monogram because its logo isn't in that set |
| Fix | The Journey marker is now position-based, so jumping straight past milestones (menu, deep link) can't leave it on the wrong number |

**Link checks.**

- The two repositories were confirmed public with `git ls-remote`. A scan of their current files found only
  `.env.example` templates and deliberately fake test values; git history was not scanned.
- GitHub, LinkedIn, Telegram, Instagram and TikTok pages **could not be loaded from this cloud environment** (the
  network policy blocks them). Their URLs are exactly as supplied and asserted by the tests, but they still need one
  click-through on a normal connection.

**Still open:**

- the exact year for Grade 9;
- Academy screenshots once it's live;
- Caleb's personal philosophy;
- live links for the HUMS website, the Bethel bot and Beginner Python, if any.

**Tests after the update:** `tsc` and `eslint` pass, the build passes. Phase 3 suite **29/29** (new checks: portrait,
repo link, the six channels with icons, and the marker after a long jump), Phase 1 **38/38**. The Phase 2 suite ran
**30/30** on this content, before the Journey-marker fix (which doesn't touch the hero).
