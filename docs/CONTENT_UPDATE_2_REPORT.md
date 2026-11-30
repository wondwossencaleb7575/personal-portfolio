# Content update 2 — experience, teaching, projects and photographs

Branch: `content-update-2`. Design, architecture, animations and existing content are unchanged except where listed.

## What changed, by requirement

| # | Requirement | Where it now appears |
| --- | --- | --- |
| 1 | About three years of HTML, CSS, JavaScript and Python | Journey, "The Beginning": "…then JavaScript. About three years of learning and building with them since." Arsenal introduction (`experienceNote`). New **HTML & CSS** skill, evidenced by the HUMS website. No percentages, certificates or employment. |
| 2 | Taught Python to six students | Journey, "Eagle Labs Academy" milestone. Arsenal "Teaching" note. Vision, Education direction. Teaching gallery statement (Caleb's own words, quoted). |
| 3 | Upcoming courses | Journey: a fifth step, **"Planned"**, with no date and a hollow dashed marker. Vision: "Planned — not started yet" under Education (Python Programming) and AI (AI Prompt Engineering). Nothing says they have started. |
| 4 | Course photographs | New **teaching gallery** in Vision (`src/data/gallery.ts`, `TeachingGallery.tsx`): Caleb's statement plus 2 photos, 4:3, two columns from tablets up, one on phones, with captions. Two placeholder slots wait for more photos and stay hidden publicly. |
| 5 | Exam Portal and HUMS screenshots | Exam Portal: the new "Eagle Labs Exam Portal for HUMS" landing page is the cover; the earlier sign-in screenshot is second. HUMS: one new frame from the screen recording (all four program cards). Academy: its first real screenshot (landing page). The projects stay separate. |
| 6 | Client project | "Language School Learning System": labelled **Client project · Role: Developer**, status **In development**, "Built entirely from scratch", "Working directly with the school's founder", context "Education Technology / Custom Software Development … not yet completed or deployed". No stack, features, results or testimonials. A "Screenshots coming soon" frame holds its place. Listed under Vision → Software development. |

## Privacy and accuracy measures

- **Client name gate.** The client's name isn't stored anywhere in the repository, which may be public. That includes
  the project slug (`language-school-learning-system`) and the tests. The site says "a language school" until
  `CLIENT_NAME` in `src/data/site.ts` is set, which should happen only after the founder agrees.
- **Projector photo.** The Windows user name, which appears in the editor's file path and in the terminal, is blurred.
- **Classroom photo.** It shows students from behind and the side only. Caleb should still confirm that publishing it is
  acceptable to the students (and their parents or guardians if minors).
- **HUMS recording.**
  - Frames with children's or staff faces, and the enrolment-statistics frame, were not used.
  - The browser tabs and address bar (showing other open tabs and a local file path) were cropped off, and the mouse
    cursor was removed.
  - One frame was dropped because it duplicated an existing screenshot.
- **Metadata.** Every image was re-encoded to WebP, which strips camera and EXIF metadata.
- **Academy screenshot.** It shows the platform's programs with days and formats (e.g. "Live online · Mon, Wed, Fri").
  That's what the platform displays, but **Caleb should confirm the schedule is current** before launch, or ask for it
  to be cropped.

## Bug fixed along the way (also present on `main` / production)

Every Journey milestone title rendered at **opacity 0** (invisible; still exposed to screen readers). The cause:
- the title's CSS opacity transition, used for desktop dimming, conflicted with GSAP's `from()`;
- on a ScrollTrigger refresh GSAP re-read the end opacity mid-transition, at about 0.

The fix (`src/lib/animations/scenes.ts`) uses `fromTo` with explicit end values plus `clearProps`. This also restores
the intended dimming of inactive titles on desktop. A regression check was added to `tests/phase3.e2e.mjs`.

## Files

- **Data:**
  - `src/data/projects.ts`: `Engagement` type, client project, new images;
  - `src/data/journey.ts`: experience, teaching, planned step;
  - `src/data/skills.ts`: HTML & CSS, teaching note, `experienceNote`;
  - `src/data/eagleLabs.ts`: activities, `planned`, client project link;
  - `src/data/site.ts`: `CLIENT_NAME`;
  - `src/data/gallery.ts` (new).
- **Components:**
  - `src/chapters/Vision/Vision.tsx`, `src/chapters/Vision/TeachingGallery.tsx` (new);
  - `src/chapters/Journey/Journey.tsx`, `Milestone.tsx`;
  - `src/chapters/Arsenal/Arsenal.tsx`, `SkillMatrix.tsx`: projects with no confirmed skills get no empty column;
  - `src/chapters/Work/ProjectPanel.tsx`, `ProjectDetailsContent.tsx`:
    - client label and role;
    - empty features and stack sections hidden;
    - pending image slots hidden publicly when real images exist.
- **Animation:** `src/lib/animations/scenes.ts`.
- **Images (new):**
  - `public/work/academy/1.webp`;
  - `public/work/exam-portal/2.webp`;
  - `public/work/hums-website/6.webp`;
  - `public/academy/gallery/python-session-code.webp`, `python-classroom.webp`.
- **Tests:** `tests/phase3.e2e.mjs` (launch-state check, 9 capabilities, title regression), `tests/phase4.e2e.mjs`
  (HUMS now has 3 images).
- **Docs:** `docs/HANDOVER.md` (content and asset maps, privacy rules, open items), this report.

## Verification (run on this branch's production build)

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | Pass |
| `npx eslint src tests` | Pass |
| `npm run build` | Pass (all routes static) |
| Image paths | All 5 new files served `200 image/webp`; no broken images on the page |
| `phase1` / `phase2` / `phase3` / `phase4` / `phase5` | 38/38 · 30/30 · **30/30** · 36/36 · 33/33 |
| `a11y.axe.mjs` | 0 violations (6 states) |
| Responsive: desktop 1440×900, tablet 820×1180, iPhone 13 | 0 horizontal overflow, 0 console errors; gallery, Journey, Vision, Arsenal, the client panel and its dialog reviewed |

## Still needed from Caleb

1. The language-school founder's permission before the client's name, branding or screenshots go public. Then set
   `CLIENT_NAME`.
2. Confirmation that the classroom photo may be published, and that the schedule shown in the Academy screenshot is
   current.
3. Dates for the planned courses, once confirmed. Until then they stay undated.
4. Optional: more teaching photos, client screenshots and Academy screenshots (locations in `docs/HANDOVER.md` § F).
