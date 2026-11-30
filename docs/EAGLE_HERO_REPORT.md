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
- **Maximum-sharpness pipeline** (`scripts/eagle/`; build-time tools only, nothing here ships to visitors):
  1. **AI upscaling:** a window around the bird in every frame is upscaled 4× with Real-ESRGAN
     (`realesr-general-x4v3`, BSD-3), then supersampled down to 2×. The general model is trained on real compressed
     footage, so it removes the source's compression smear rather than sharpening it. Run without PyTorch: the
     published checkpoint is read directly and rebuilt as ONNX (`realesrgan_onnx.py`). Checked frame to frame: the
     restored feather detail is stable (no shimmer).
  2. **Precise cutout:** BiRefNet on the upscaled frames, where the eagle fills the model's view.
  3. **Clean edges:** sky seen through gaps between flight feathers is knocked out (matched against a reconstructed
     clean sky; the warm-white head and tail are excluded), the matte is tightened by one source pixel (no dark
     upscaler overshoot line), and edge colours are decontaminated (no blue sky fringe).
  4. **Stabilisation:** a smooth cubic fit over the clip removes the handheld drift and zoom while keeping the bird's
     own motion.
  5. **Seamless loop:**
     - the loop points (frames 2 → 126) were chosen by matching both the silhouette and the head position;
     - the remaining 6 px offset is spread as an imperceptible drift across the loop;
     - the 8 seam frames are optical-flow morphs, guided at the head, so the wings move from one pose into the next
       instead of showing both.
- **Delivery format: "stacked alpha" video.** The colour frame sits on top and its matte underneath, so ordinary
  VP9 WebM and H.264 MP4 work in every browser with no alpha codec.
  - Large (1568×896, any laptop- or desktop-width screen; a Retina screen shows the bird at about 1:1): 1.1 MB WebM
    / 0.99 MB MP4.
  - Standard (896×512, tablets and phones): 616 KB / 477 KB.
  - Still: 51 KB.
  - Which file loads follows the screen, not the CPU, so 4-core laptops get the sharp version too.
- **Rebuilding:** the header of `scripts/eagle/build_eagle_assets.py` lists every step. The source video isn't in the
  repository.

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

- **Laptops / desktops:** large footage, light shafts. **Tablets / phones:** standard footage; phones also get no shafts, fewer particles, pixel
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
| `phase2` (3D hero) | **32/32**, including new checks: footage loads and plays (large), stages, mobile uses the standard footage, reduced motion shows the still without downloading the video, no-WebGL poster, memory stable after scrubbing, context-loss fallback |
| `phase1` / `phase3` / `phase4` / `phase5` | 38/38 · 30/30 · 36/36 · 33/33. The other seven chapters are unchanged in function. |
| `a11y.axe.mjs` | 0 violations (6 states) |
| `lifecycle.e2e.mjs` (dev, StrictMode) | Pass: one Lenis, pins rebuilt across resize, no console warnings |
| Visual review | Desktop 1440×900 at all five stages, iPhone 13, reduced motion: 0 console errors |

The tests run in headless Chromium with software WebGL (`?webgl=force`). Real-GPU frame rates and real
iOS/Android/Safari playback haven't been measured.

## Limitations

- **Seam:** the seam's wings morph cleanly; for about 2 frames (0.07 s) the head is slightly soft, which reads as
  motion blur during the wing beat.
- **Resolution:** sharpness is limited by the source: 720p at about 0.75 Mbit/s, likely a messaging-app re-encode.
  The AI upscaling restores real edges and texture, but it can't recover detail the camera file never held. **The
  original clip (1080p or 4K) would still be the biggest improvement**: rerun the scripts on it, with no code changes
  needed.
- **A 2D plane:** the eagle is always seen from the camera's angle of the footage. Camera moves were kept modest so
  this never reads as flat.
- **Licensing:** the source clip carries a "sasse" watermark. Caleb confirmed the rights; the watermark isn't in any
  asset. If the clip came from a stock library, keep its licence on file.
