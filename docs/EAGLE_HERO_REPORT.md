# Eagle hero — report

Branch: `eagle-hero` (built on `content-update-2`). The abstract glass centrepiece ("The Origin") is replaced by an
eagle in flight. Everything else is preserved: the other seven chapters, typography, navigation, layouts, the
Lenis instance and the scroll architecture.

## Approach: hybrid (real footage in a 3D environment)

The reference Caleb supplied is a 40-second video of a bald eagle flying toward the camera against an overcast sky
(rights confirmed by Caleb). It is footage, not a 3D model, so it is **not** presented as a rigged 3D eagle. The
eagle's wing motion is the bird's own; the depth, light and camera are 3D.

- **The footage used:**
  - 29.6–33.8 s: four natural wing beats, frontal, the bird always fully in frame;
  - chosen by measuring the silhouette in every frame for the cleanest loop and the largest bird (best
    resolution).
- **The cutout:**
  - every frame matted with ISNet (rembg), a build-time tool only; it isn't shipped;
  - mattes cleaned;
  - edge colours decontaminated: the footage's chroma subsampling bled sky blue into the outline, so edge pixels take
    the bird's own interior colour and brightness;
  - the shot's slow drift and zoom removed, the body's own motion kept;
  - the loop made seamless with a 10-frame cross-fade.
- **Delivery format: "stacked alpha" video.** The colour frame sits on top and its matte underneath, so ordinary
  VP9 WebM and H.264 MP4 work in every browser with no alpha codec.
  - Large (896×512 eagle frame): 643 KB WebM / 505 KB MP4.
  - Small (672×384): 444 KB / 334 KB.
  - Still: 24 KB.
  - **Sharpness pass:** the bird is kept at its native pixels (never scaled down or up in the files) and encoded at
    high quality. On screen it is held to a modest size, the closest camera stage pulls back slightly, a gentle unsharp
    mask runs inside the bird only, and the fly-past fades out before the bird is enlarged far beyond its source
    pixels.
- **Rebuilding:** `scripts/eagle/build_eagle_assets.py`. Its header documents the full pipeline. The source video
  isn't in the repository.

## In the scene

| Part | What it does |
| --- | --- |
| `HeroEagle` | The footage on a camera-facing plane (never seen edge-on). Its own shader adds three things: a grade (more contrast, lower exposure, natural head and beak, cooled shadows), a **directional rim light** from the matte's edge (thin white-blue light on the edges facing the light; blue as an accent, not an outline) and the reveal. Natural drift: two slow incommensurate sines, with the bank following the sideways motion. A soft blue backlight halo sits behind it. |
| Camera | The existing rig. It now follows part of the eagle's drift, like a long lens. Pointer parallax is unchanged. |
| Dust | Streams toward the camera at `heroState.travel`, so the camera travels with the bird. 420 / 240 / 110 points by tier. |
| Atmosphere | The existing light shafts and fog, unchanged. |
| Removed | `HeroObject` (crystal, iris, rings, lattice), `HeroLighting` (studio environment, lights). Nothing left needs them, so there's no PBR or environment bake at startup. |

**Scroll story (same pin, same five stages, same GSAP / ScrollTrigger / Lenis):**

1. **Reveal:** the rim light finds the silhouette in the dark, then the plumage fades up as the eagle glides in from
   depth, beside the headline.
2. **Identity:** the eagle lifts above CALEB and the roles; nothing overlaps the name.
3. **Immersion:** the camera closes in and travels with it; the dust streams.
4. **Transformation:** the eagle banks away to the right and its wing beat calms (playback 0.78×) beside
   Build / Solve / Launch.
5. **Transition:** the wing beat quickens and the eagle climbs toward and past the viewer, fading as it passes. The
   outro follows, then the scene recedes into Identity.

On phones there's natural scroll with no pin: the eagle flies on with the hero's scroll progress.

## Responsive, accessibility, fallbacks

- **Desktop / tablet:** large footage, light shafts. **Phones:** small footage, no shafts, fewer particles, pixel
  ratio ≤ 1.25.
- **Reduced motion:** a still frame of the eagle (wings raised). The footage is **never downloaded**; there's no
  drift and no timeline.
- **Autoplay refused** (e.g. iOS Low Power Mode), a decode error, or no frame within 6 s: the still is shown. The
  reveal is never blocked.
- **No hardware WebGL:** posters rendered from the live scene (`public/hero/eagle-{desktop,mobile}.webp`). The
  Connection chapter's faint closing bookend now uses the eagle poster too.
- **Pausing and cleanup:**
  - the footage pauses when the hero is off screen or the tab is hidden;
  - on unmount the video's decoder is released and textures, geometry and materials are disposed.
- **Supporting change:** CSP `media-src 'none'` → `'self'` (same-origin video only). Without it the browser blocked
  the footage.

## Tests (run on this branch's production build)

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` / `npx eslint src tests` / `npm run build` | Pass / pass / pass |
| `phase2` (3D hero) | **32/32**, including new checks: footage loads and plays (large), stages, mobile uses the small footage, reduced motion shows the still without downloading the video, no-WebGL poster, memory stable after scrubbing, context-loss fallback |
| `phase1` / `phase3` / `phase4` / `phase5` | 38/38 · 30/30 · 36/36 · 33/33. The other seven chapters are unchanged in function. |
| `a11y.axe.mjs` | 0 violations (6 states) |
| `lifecycle.e2e.mjs` (dev, StrictMode) | Pass: one Lenis, pins rebuilt across resize, no console warnings |
| Visual review | Desktop 1440×900 at all five stages, iPhone 13, reduced motion: 0 console errors |

The tests run in headless Chromium with software WebGL (`?webgl=force`). Real-GPU frame rates and real
iOS/Android/Safari playback haven't been measured.

## Limitations

- **Cutout model:** ISNet was used for speed. BiRefNet was slightly crisper on the thinnest wingtips (about 45 min
  of processing); rerunning step 2 of the script with it and rebuilding would improve them.
- **Seam:** a faint cross-fade trace is visible for about ⅓ s at the loop seam.
- **Resolution:** the eagle's resolution is limited by the source: 720p at about 0.75 Mbit/s, likely a
  messaging-app re-encode, giving about 800 px across at most. On 2× (Retina) screens it is still slightly soft at the
  closest stage. **The original, uncompressed clip (1080p or 4K) would be the biggest improvement**: rerun the
  script on it, with no code changes needed.
- **A 2D plane:** the eagle is always seen from the camera's angle of the footage. Camera moves were kept modest so
  this never reads as flat.
- **Licensing:** the source clip carries a "sasse" watermark. Caleb confirmed the rights; the watermark isn't in any
  asset. If the clip came from a stock library, keep its licence on file.
