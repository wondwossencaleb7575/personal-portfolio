# Eagle hero — report

Branch: `eagle-hero`, merged to `main`. The abstract glass centrepiece ("The Origin") is replaced by an eagle in
flight. Everything else is preserved: the other seven chapters, typography, navigation, layouts, the Lenis instance
and the scroll architecture.

## Approach: a still picture, moved by the scene

The eagle is **Caleb's eagle picture** (rights confirmed by Caleb). A still image has no wing motion, so none is
claimed. The motion comes from the scene around it: the reveal from darkness, drift and banking, the camera, light,
dust and the fly-past. This is a 2D picture placed in a 3D environment, not a 3D model.

(An earlier version used the bird from Caleb's flight video, with real wing beats. Caleb chose this picture instead.
That pipeline is in git history.)

### Asset pipeline (`scripts/eagle/`, build-time only; nothing here ships to visitors)

1. **AI upscaling:** the whole picture (750×410, JPEG-compressed) is upscaled 4× with Real-ESRGAN
   (`realesr-general-x4v3`, BSD-3). It runs without PyTorch: `realesrgan_onnx.py` reads the published checkpoint and
   rebuilds the network as ONNX.
2. **Cutout:** BiRefNet (rembg) separates the bird. The picture's own spark trail and backdrop are left out; the
   site's scene provides the atmosphere.
3. **Edges:** the matte is tightened slightly and the edge colours decontaminated.
4. **Output:** transparent WebP, cropped around the bird:
   - **large:** 1871×1492, 262 KB, for laptop- and desktop-width screens (sharp on Retina);
   - **standard:** 1024×817, 128 KB, for tablets and phones.

   Which one loads follows the screen size, not the CPU. Rebuild with `scripts/eagle/build_picture_eagle.py`; its
   header has the commands.

## In the scene

| Part | What it does |
| --- | --- |
| `HeroEagle` | The picture on a camera-facing plane (never seen edge-on), mipmapped so it stays smooth while moving. Its shader adds the key level, a **directional rim light** from the cutout's edge (thin blue-white light only on edges facing the light) and the reveal. Natural drift: two slow incommensurate sines, with the bank following the sideways motion. A fine pointer leans it a few degrees and swings the light. A soft blue backlight halo sits behind it. |
| Camera | The existing rig. It follows part of the eagle's drift, like a long lens. Pointer parallax is unchanged. |
| Dust | Streams toward the camera, so the camera travels with the bird. |
| Atmosphere | The existing light shafts and fog. |

**Scroll story (same pin, same five stages, same GSAP / ScrollTrigger / Lenis):**

1. **Reveal:** the rim light finds the silhouette in the dark, then the eagle fades up as it glides in from depth,
   beside the headline.
2. **Identity:** it lifts above CALEB and the roles, fully in frame, never covering the name.
3. **Close-up:** the camera closes in and travels with it; the dust streams.
4. **Bank:** it banks away to the right into a glide, beside Build / Solve / Launch.
5. **Fly-past:** it flies toward the camera and up past the viewer, fading before it is magnified beyond the
   picture's detail. The outro follows, then the scene recedes into Identity.

On phones there's natural scroll with no pin: the eagle flies on with the hero's scroll progress.

## Responsive, accessibility, fallbacks

- **Reduced motion:** the eagle shown composed and still, with no drift and no timeline.
- **No hardware WebGL:** posters rendered from the live scene (`public/hero/eagle-{desktop,mobile}.webp`). The
  Connection chapter's faint closing bookend uses the eagle poster too.
- **A missing or failed picture never blocks the reveal** (verified: with the file absent, the hero still revealed
  and logged only the 404).
- **Cleanup:** on unmount the texture, geometry and materials are disposed.
- **Security:** no video is used any more, so the CSP is back to `media-src 'none'`.

## Tests (run on the final build)

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` / `npx eslint src tests` / `npm run build` | Pass / pass / pass |
| `phase2` (3D hero) | **32/32**, including: picture loads (large on desktop, standard on mobile), no video requested, all five stages, reduced motion shows the eagle still, no-WebGL poster, memory stable after scrubbing, context-loss fallback |
| `phase1` / `phase3` / `phase4` / `phase5` | 38/38 · 30/30 · 36/36 · 33/33. The other seven chapters are unchanged in function. |
| `a11y.axe.mjs` | 0 violations (6 states) |
| Visual review | Desktop 1440×900 at all five stages and iPhone 13: 0 console errors |

The tests run in headless Chromium with software WebGL (`?webgl=force`). Real-GPU frame rates and real devices
haven't been measured.

## Limitations

- **No wing motion:** the eagle is a still picture. Wing flex (cutting the wings into layers and bending them
  slowly) or an animated spark trail could be added later.
- **The picture's style:** it is a dramatic, digitally painted image with strong orange highlights. That's Caleb's
  choice, and different from the natural look of the earlier footage.
- **Resolution:** the original is 750×410. The AI upscaling gives clean edges, but fine feather texture is partly
  generated by the upscaler.
- **Licensing:** Caleb confirmed the rights to the picture. If it came from a stock or AI-image service, keep its
  licence on file.
