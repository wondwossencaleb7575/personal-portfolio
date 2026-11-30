# Eagle hero — report

Branch: `eagle-hero`, merged to `main`. The abstract glass centrepiece ("The Origin") is replaced by an eagle in
flight. Everything else is preserved: the other seven chapters, typography, navigation, layouts, the Lenis instance
and the scroll architecture.

## Approach: Caleb's eagle, animated (hybrid)

The eagle is a **PixVerse animation of Caleb's eagle picture**. Caleb confirmed that his plan allows using this
file, including without its watermark. It shows two real wing beats over 5 s at 24 fps (1024×592). It is an AI
animation of a 2D picture, cut out and placed in a 3D environment: not a 3D model. Depth comes from the camera, dust
and light around it.

(Earlier versions used Caleb's real eagle footage, and then the still picture. Both are in git history.)

### Asset pipeline (`scripts/eagle/`, build-time only; nothing here ships to visitors)

1. **AI upscaling:** every frame upscaled 4× with Real-ESRGAN (`realesr-general-x4v3`, BSD-3) and supersampled to 2×
   (`upscale_frames.py`). It runs without PyTorch: `realesrgan_onnx.py` reads the published checkpoint and rebuilds
   it as ONNX.
2. **Cutout:** BiRefNet (rembg) on the upscaled frames. The clip's nebula background drops away.
3. **Edges and clipping** (`build_eagle_assets.py`):
   - the edge colours are decontaminated;
   - on upstrokes the clip's own frame cuts the raised wing off at the top, so those tips **fade softly into the
     dark** (a source-space fade on transparency only) instead of ending in a straight line;
   - the top-right corner, where the clip's animated watermark sits, fades out the same way.
4. **Loop:**
   - a cubic-fit stabilisation;
   - loop frames 0 → 98 (4.1 s), chosen by matching silhouette and head;
   - the 10 px seam offset is spread across the loop;
   - the 8 seam frames are head-guided optical-flow morphs, so the wings flow from one pose into the next.
5. **Output: "stacked alpha" video.** Colour on top, matte below, in plain VP9 WebM and H.264 MP4.
   - Large (1536×1024, laptop- and desktop-width screens): 2.3 MB / 2.0 MB.
   - Standard (864×576, tablets and phones): 1.2 MB / 1.0 MB.
   - Still (reduced motion, blocked autoplay): 94 KB.

   Which one loads follows the screen size. The header of `build_eagle_assets.py` lists every command, with the
   exact options used.

## In the scene

| Part | What it does |
| --- | --- |
| `HeroEagle` | The animated eagle on a camera-facing plane (never seen edge-on); the footage pauses off screen and in hidden tabs. Its shader adds the key level, a **directional rim light** from the cutout's edge (thin blue-white light only on edges facing the light) and the reveal. Natural drift: two slow incommensurate sines, with the bank following the sideways motion. A fine pointer leans it a few degrees and swings the light. A soft blue backlight halo sits behind it. |
| Camera | The existing rig. It follows part of the eagle's drift, like a long lens. Pointer parallax is unchanged. |
| Dust | Streams toward the camera, so the camera travels with the bird. |
| Atmosphere | The existing light shafts and fog. |

**Scroll story (same pin, same five stages, same GSAP / ScrollTrigger / Lenis):**

1. **Reveal:** the rim light finds the silhouette in the dark, then the eagle fades up as it glides in from depth,
   beside the headline.
2. **Identity:** it lifts above CALEB and the roles, fully in frame, never covering the name.
3. **Close-up:** the camera closes in and travels with it; the dust streams.
4. **Bank:** it banks away to the right and its wing beat calms, beside Build / Solve / Launch.
5. **Fly-past:** its wing beat quickens as it flies toward the camera and up past the viewer, fading before it is
   magnified beyond the footage's detail. The outro follows, then the scene recedes into Identity.

On phones there's natural scroll with no pin: the eagle flies on with the hero's scroll progress.

## Responsive, accessibility, fallbacks

- **Reduced motion:** a still of the eagle (wings raised, close to the original picture). The footage is **never
  downloaded**; there's no drift and no timeline.
- **Autoplay refused** (e.g. iOS Low Power Mode), a decode error, or no frame within 6 s: the still is shown. The
  reveal is never blocked.
- **No hardware WebGL:** posters rendered from the live scene (`public/hero/eagle-{desktop,mobile}.webp`). The
  Connection chapter's faint closing bookend uses the eagle poster too.
- **Cleanup:** on unmount the video decoder is released and textures, geometry and materials are disposed.
- **Security:** CSP `media-src 'self'` (same-origin video only).

## Tests (run on the final build)

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` / `npx eslint src tests` / `npm run build` | Pass / pass / pass |
| `phase2` (3D hero) | **32/32**, including: the large loop loads and plays on desktop, the standard loop on mobile, all five stages, reduced motion shows the still without downloading video, no-WebGL poster, memory stable after scrubbing, context-loss fallback |
| `phase1` / `phase3` / `phase4` / `phase5` | 38/38 · 30/30 · 36/36 · 33/33. The other seven chapters are unchanged in function. |
| `a11y.axe.mjs` | 0 violations (6 states) |
| Visual review | Desktop 1440×900 at all five stages and iPhone 13: 0 console errors |

The tests run in headless Chromium with software WebGL (`?webgl=force`). Real-GPU frame rates and real devices
haven't been measured.

## Limitations

- **AI animation:** in a few frames the far wing morphs the way AI video does; at speed it reads as motion. The
  plumage drifts between the picture's orange and a cooler blue-grey over the clip.
- **Clipped upstrokes:** the clip cuts the raised wing off at its top edge, so those wingtips fade into the dark
  rather than showing in full. A regeneration with the whole wingspan in frame (and at 1080p) would remove this and
  sharpen everything: rerun the scripts, with no code changes needed.
- **Weight:** the large loop is 2.3 MB; the detailed painted plumage costs more to encode than the earlier footage.
- **Licensing:** Caleb confirmed the rights to the picture and that his PixVerse plan allows use of this file.
