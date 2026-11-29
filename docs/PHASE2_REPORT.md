# Phase 2 — The Cinematic 3D Hero: delivery report

## 1. What was created

The Arrival chapter is now a pinned, scroll-choreographed 3D hero built around **"The Origin"**, an original procedural
object that serves as Caleb's visual signature. The page text is:

- **BUILDING WHAT COMES NEXT.**
- **CALEB**, with DEVELOPER · FOUNDER · CREATIVE TECHNOLOGIST
- **Build. / Solve. / Launch.**
- **Ideas → Code → Impact.**

Five stages run on the existing Lenis + ScrollTrigger engine: Reveal → Identity → Immersion → Transformation →
Transition. Phones get the same story with natural scrolling. Reduced motion gets a composed still. Browsers without
WebGL get a poster rendered from the real scene.

Phase 1 infrastructure was extended, not duplicated: the single Lenis instance, `gsap.ts` registration, `useMotion`
(gsap.matchMedia), `ChapterWrapper`, `SceneSlot` (lazy loading) and the `scrollState` bus. Other chapters are untouched.
The only global change is removing the old `arrival` entry from the scene registry, because the hero now owns its own
choreography.

## 2. How the object was built

All geometry is generated in code (`src/lib/three/geometry.ts`) with a seeded PRNG and a position hash, so it's
identical on every load.

| Part | Construction | Draw calls |
| --- | --- | --- |
| **Core** | Icosahedron (detail 1), each vertex pushed in or out by a position hash, stretched 1.55× on Y and twisted; non-indexed, so it's flat-faceted. Refractive glass: `MeshPhysicalMaterial`, transmission 1, IOR 1.5, blue attenuation, clearcoat, light iridescence | 1 |
| **Seed + halo** | Octahedron (unlit, ice-white) inside the glass plus an additive sprite with a canvas-drawn radial falloff. This substitutes for bloom, with no post-processing | 2 |
| **Iris** | 12 petal blades: an asymmetric `Shape` (full belly, straight spine, clipped tip) with a machined slot hole, extruded with a fine bevel. Drawn as one `InstancedMesh`. Brushed-titanium metal (metalness 1, roughness 0.3, clearcoat) | 1 |
| **Edge hairlines** | A `TubeGeometry` tracing each blade's spine, sharing the blade matrices, electric blue, unlit. These are the only "neon" in the object | 1 |
| **Orbits** | Three partial tori (arcs of 0.6π–1.55π), each on its own scattered plane. They swing into alignment during Transformation and carry two small accent nodes each | 3 + 6 |
| **Lattice** | `EdgesGeometry` of a radius-2.7 geodesic icosahedron, additive lines. It only appears when the iris opens | 1 |

**Blade layout** is recomputed only when the opening value changes (with no per-frame allocation, since the scratch
quaternions are module-level). For each blade:

```
orient(angle around Z) · fold(about local Y, (1−open)·1.25) · pitch(about local X, 0.9 − 0.45·open)
```

Closed, the petals lean forward into a crown around the crystal. Open, they flatten into a turbine-like aperture.

## 3. Assets and licenses

**No downloaded models, textures or HDRIs are used.** The brief allowed licensed existing assets, but procedural
geometry gave a stronger, unique silhouette with no license or provenance questions and no model download (0 bytes of
3D assets). The only third-party code is the libraries themselves:

| Asset | Source | License |
| --- | --- | --- |
| three.js 0.187 (geometry primitives, `PMREMGenerator`, materials) | npm `three` | MIT |
| React Three Fiber 9.8 | npm `@react-three/fiber` | MIT |
| Environment map | Procedural: a "virtual studio" (`createStudioEnvironment`) baked once with PMREM | Original |
| Particle, halo and light-shaft textures | Drawn on a `<canvas>` at runtime | Original |
| Fallback posters `public/hero/origin-{desktop,mobile}.webp` (34 KB + 16 KB) | Rendered from this scene with Playwright, encoded to WebP | Original |

No new npm dependencies were added in Phase 2. `@react-three/drei` and `@react-three/postprocessing` weren't needed.

## 4. Camera system (`components/three/HeroCamera.tsx`)

- **The camera always orbits the object at the origin**, on a sphere defined by `heroState.radius / azimuth /
  elevation / fov`. GSAP animates those values.
- **Composition uses the camera's view offset** (`setViewOffset`, driven by `shiftX/shiftY`). It slides the frame so
  the object sits right of the headline or above the text on phones, without changing perspective. The orbit stays
  centred on the object.
- **Smoothing layers.** Every input is exponentially damped, so nothing snaps:
  - the Stage 01 dolly (starts 3.2 units further back and settles as the scene reveals);
  - pointer parallax (±0.1 rad azimuth, ±0.06 elevation), fine hover pointers only, passive listener, ignored under
    reduced motion;
  - a slow idle sway on touch devices instead of pointer response;
  - portrait screens pull back automatically so the object fits.
- **Projection updates are throttled.** The projection matrix is only recalculated when fov, offset or canvas size
  actually changes.

## 5. Scroll timeline (`chapters/Arrival/ArrivalAnimations.ts`)

One `MotionSetup` run by `HeroTimeline` through `useMotion`, so it rebuilds per breakpoint and motion preference and
reverts completely on unmount. **The same GSAP timeline tweens DOM elements and the plain `heroState` object**, which
the R3F scene reads in `useFrame` (`lib/three/heroState.ts`). Neither side imports the other, and nothing re-renders
React.

**Stage 01 (Reveal)** is time-based. The headline lines rise when the preloader lifts. The 3D reveal
(`heroState.reveal`) waits for both the curtain and `markHeroSceneReady()`, which fires after the environment is baked
and shaders are pre-compiled with `compileAsync`, so the first visible frame doesn't stutter. As the reveal plays, the
environment and blue rim light come up first and the white key light follows, like a stage cue.

**Desktop and tablet** pin the hero for 3.2 (desktop) or 2.2 (tablet) viewport heights, scrubbed with 0.8 s smoothing,
on a timeline 10 units long:

| Units | Stage | DOM | 3D |
| --- | --- | --- | --- |
| 0–2 | 02 Identity | Headline leaves; CALEB rises from its mask; roles step in | Camera eases in (radius 8.6 → 7.8), object drifts right |
| 2–4.2 | 03 Immersion | Identity clears | Push in to radius 5.2, fov 34, object centred; key light drops, rim rises, glow up, dust thins |
| 4.2–7.2 | 04 Transformation | Build. / Solve. / Launch. step in (left) | Camera swings about 1.6 rad around and up; iris opens fully; lattice appears; orbits align (complete by 6.6, then held) |
| 7.2–10 | 05 Transition | Outro + "Continue" cue | Pull back to radius 8.4, object settles right; iris half-closes; lattice fades; then the pin releases into Identity |

A decorative 01–05 progress rail tracks the sequence. The whole hero is one viewport plus 3.2 screens of scrolling on
desktop, with no empty stretches.

**Phones** don't pin. Text blocks reveal as they enter, the object opens with the hero's own scroll progress, and the
3D backdrop (sticky) dims to 40% so text stays readable over it.

**Reduced motion** has no timeline: `heroState` is set to a composed still (iris half open, lattice hinted), the layout
is static and stacked, and the canvas renders on demand only.

**Layout modes.** One set of markup is styled two ways by `chapters/Arrival/arrival.css`. The default is a stacked,
readable layout (no JS, reduced motion, phones). `[data-mode="cinematic"]` layers the stages in one pinned viewport and
is only set by the timeline when it will animate them. Content is never hidden by CSS.

## 6. Mobile optimisation

`lib/three/performance.ts` picks a tier once at mount. `?quality=high|medium|low` overrides it for QA.

| | high (desktop) | medium (tablet, touch laptops, ≤4 cores) | low (phones, ≤2 GB or ≤2 cores) |
| --- | --- | --- | --- |
| Pixel ratio cap | 1.75 | 1.5 | 1.25 |
| MSAA | on | on | off |
| Glass | real transmission | transmission at ½ resolution | translucent stand-in, no extra pass |
| Blades / particles | 12 / 520 | 12 / 280 | 10 / 120 |
| Light shafts | yes | yes | no |
| Measured draw calls | 31 | 31 | 15 |

Phones also lose the pin, pointer response and the light shafts, and keep natural vertical scrolling. An
**adaptive-pixel-ratio watchdog** lowers DPR in 0.25 steps (never raising it again) if the frame rate stays under
45 fps after a 3 s warm-up.

## 7. Performance decisions

- **3D stays out of the critical path.** three.js and R3F are one lazy chunk (`next/dynamic`, `ssr: false`): 242 KB
  gzipped and **not referenced in the initial HTML**. Initial JS is about 233 KB gzipped. The canvas mounts on idle
  after hydration, so it bakes and compiles behind the preloader instead of after it.
- **Render loop policy.** The loop is `always` only while the hero is on screen and motion is allowed; otherwise it's
  `demand`. An IntersectionObserver stops all GPU work once you scroll past the hero.
- **Cheap scene.**
  - Draw calls: 31 on high (the glass's transmission pass re-renders the opaque objects), 15 on low.
  - About 28k triangles.
  - Instancing for blades and edges.
  - No shadow maps, no post-processing.
  - Environment map baked once.
  - No custom shaders: built-in materials covered everything, so none were justified.
- **No per-frame allocation.** Scratch vectors and quaternions are module-level, and blade matrices update only when
  the opening value changes.
- **Disposal.** Every geometry, material and texture created with `useMemo` is disposed in effect cleanups; the PMREM
  render target is disposed on unmount; `scene.environment` and `scene.fog` are cleared; R3F disposes the renderer.
  Verified: GPU geometry, texture and shader-program counts stay identical across repeated full scrubs, and losing the
  WebGL context swaps cleanly to the poster.

## 8. Files

**Created**

- `src/lib/three/heroState.ts`: the GSAP ↔ R3F contract and the scene-ready signal
- `src/lib/three/geometry.ts`: procedural geometry
- `src/lib/three/materials.ts`: materials, canvas textures, studio environment
- `src/lib/three/performance.ts`: quality tiers and frame budget
- `src/components/three/HeroScene.tsx`, `HeroObject.tsx`, `HeroLighting.tsx`, `HeroParticles.tsx`,
  `HeroAtmosphere.tsx`, `HeroCamera.tsx`
- `src/chapters/Arrival/ArrivalContent.tsx`, `ArrivalAnimations.ts`, `HeroTimeline.tsx`, `arrival.css`
- `public/hero/origin-desktop.webp`, `public/hero/origin-mobile.webp`
- `tests/phase2.e2e.mjs`, `docs/PHASE2_REPORT.md`

**Modified**

| File | Change |
| --- | --- |
| `src/chapters/Arrival/Arrival.tsx` | Rebuilt as the hero composition |
| `src/components/three/SceneCanvas.tsx` | Tiered canvas, adaptive DPR, debug hooks behind `?debug3d` |
| `src/components/three/SceneSlot.tsx` | Mounts on idle (not after reveal); poster on fallback |
| `src/components/three/SceneFallback.tsx` | Art-directed poster via `getImageProps` |
| `src/lib/animations/scenes.ts` | Removed the Phase 1 `arrival` scene |
| `src/data/profile.ts` | Added `headline` |
| `src/app/globals.css` | Imports `arrival.css` |
| `tests/phase1.e2e.mjs`, `tests/lifecycle.e2e.mjs` | Expect the new hero pin; new hero selector |

### Deviations from the suggested structure

- **No `motion/HeroTimeline.tsx` or `HeroTextReveal.tsx`.** `HeroTimeline` lives in `chapters/Arrival/` so the
  chapter is self-contained. Text reveals are a few lines inside the timeline (masked lines from Phase 1's `.line-mask`),
  so a separate component would have been an empty abstraction.
- **Added `HeroAtmosphere.tsx`** (light shafts) and `heroState.ts`.
- **Global CSS instead of CSS Modules.** The project's Turbopack rule (from the Next 16.4 template) sends every `.css`
  file through the Tailwind loader as global CSS, so `*.module.css` imports come back empty. `arrival.css` uses
  BEM-prefixed global classes instead, matching the Phase 1 conventions.

## 9. Tests executed (all run in this session)

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | Pass |
| `npx eslint` (Next core-web-vitals + React Compiler rules) | Pass, 0 problems |
| `npm run build` | Pass, `/` static |
| `tests/phase2.e2e.mjs` (production server, Chromium) | **30 / 30** |
| `tests/phase1.e2e.mjs` (regression) | **38 / 38** |
| `tests/lifecycle.e2e.mjs` (dev server, React StrictMode double-mount, resize desktop → mobile → desktop) | Pass: 3 → 0 → 3 pins, one Lenis root, identical page height |
| Visual review | Every stage at 1440×900, 834×1112 and 390×844, plus posters, reduced motion and no-WebGL |

The Phase 2 suite covers:

- **Setup:** cinematic mode; canvas mounted and revealed; draw calls under 60; one Lenis instance.
- **Stages:** each stage's text visibility and camera / iris / lattice / orbit values at the right scroll positions;
  the pin releasing into Identity with the nav updating; rewinding restores Stage 01.
- **Resources:** stable GPU geometries, textures and programs after repeated scrubbing.
- **Input:** fine-pointer input reaching the camera rig.
- **Context loss:** swaps to the poster.
- **Mobile:** no pin, low tier, DPR ≤ 1.25, the object still transforms with scroll, all text reachable, no overflow.
- **Reduced motion:** static layout and composed still.
- **No WebGL:** the poster loads.
- **Console:** zero errors in every mode.

Visual review led to:

- moving the layout from CSS Modules (which were coming back empty) to global CSS;
- redesigning the blades, which first read as dark spikes;
- making the metal brighter and the studio environment stronger;
- making the glass clearer and less saturated;
- pulling the camera back in Stages 03–04;
- moving the Stage 04 framing so the object doesn't sit under the captions.

**Environment caveat.** This container renders WebGL in software (SwiftShader, about 2.5 fps), so screenshots were
taken after letting the damping settle. Real-GPU frame rates and the look on actual hardware (especially refraction
quality) were not measured here.

## 10. Known limitations

- **Not checked on real devices.** Not tested on real GPUs, iOS Safari or Android. The quality tiers are heuristics;
  tune them after a real-device pass.
- **Refraction artifacts.** Transmission picks up the blades behind the glass, which can look busy at some angles
  (Stage 04).
- **Rotation responds within a fraction of a second.** Camera and blade damping are frame-rate-independent, but on very
  slow devices (under 20 fps, where each frame's step is capped) the response is slower in real time.
- **Console warning.** `THREE.Clock` deprecation comes from inside React Three Fiber 9.8.2. It's harmless.
- **Re-baking the posters.** If the object or stage-1 framing changes, the posters must be regenerated with Playwright
  (screenshot with `header, .arrival__frame, .grain` hidden; 1440×900 @1.5 and 390×844 @2), then converted to WebP.
- **The `?debug3d` flag** exposes the renderer and hero state on `window` for QA. It has no effect without the flag.

## 11. Recommendations for Phase 3

1. **Run a real-device pass first** (iPhone, mid-range Android, a 60 Hz laptop) and adjust the tier thresholds and
   `PIN_LENGTH`.
2. **Hand off to the next chapter:** Identity can take a cue from `heroState` (the object at its Stage 05 pose) for
   colour continuity. Keep using `scrollState` and `heroState` rather than new global state.
3. **For future chapters, reuse the pattern:** a chapter-owned `*Animations.ts` and a `HeroTimeline`-style client
   boundary. Use the scene registry for simpler chapters.
4. **If more 3D appears later,** share one Canvas (scissor/views) instead of mounting a second WebGL context.
5. **Push the repo** (see the open question in the Phase 1 hand-off) so CI can run `tsc`, `eslint`, `build` and the
   Playwright suites.
