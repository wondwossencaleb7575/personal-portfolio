/**
 * The contract between the Arrival chapter's GSAP timeline (DOM side) and
 * the WebGL hero (React Three Fiber side).
 *
 * GSAP tweens these plain numbers; the 3D components read them every frame
 * in useFrame. Neither side imports the other, nothing re-renders React, and
 * the timeline works even before the lazily-loaded scene exists.
 *
 * Units
 * - radius / target*: world units. azimuth / elevation: radians. fov: degrees.
 * - shiftX / shiftY: framing offset as a fraction of the viewport (camera
 *   view offset). Positive shiftX moves the object to the right of centre.
 * - Everything else is a 0 → 1 (or small) factor.
 */
export interface HeroState {
  /** Stage 01 intro: the eagle and its environment emerge from darkness. */
  reveal: number;
  radius: number;
  azimuth: number;
  elevation: number;
  fov: number;
  shiftX: number;
  shiftY: number;
  /** Forward flight toward (and finally past) the camera, 0 → 1. */
  approach: number;
  /** Roll of the eagle in radians (banking into a turn), added to its natural drift. */
  bank: number;
  /** Wing-beat speed: playback rate of the real flight footage (1 = as filmed). */
  beat: number;
  /** Soft blue backlight halo behind the eagle. */
  glow: number;
  /** Key (front light on the plumage) and rim (electric-blue edge light) levels. */
  key: number;
  rim: number;
  /** Dust visibility, and how fast it streams past (the camera travelling with the eagle). */
  dust: number;
  travel: number;
}

export const HERO_DEFAULTS: Readonly<HeroState> = {
  reveal: 0,
  radius: 8.6,
  azimuth: 0.12,
  elevation: 0.08,
  fov: 30,
  shiftX: 0.2,
  shiftY: 0.08,
  approach: 0,
  bank: 0,
  beat: 1,
  glow: 0.55,
  key: 1,
  rim: 0.8,
  dust: 1,
  travel: 0.35,
};

export const heroState: HeroState = { ...HERO_DEFAULTS };

/** Restore defaults (e.g. when timelines are rebuilt). */
export function resetHeroState(overrides: Partial<HeroState> = {}) {
  Object.assign(heroState, HERO_DEFAULTS, overrides);
}

/** Normalised pointer (-1 → 1), written by HeroCamera. Fine pointers only. */
export const heroPointer = { x: 0, y: 0, active: false };

// ---- "scene ready" signal: first frame compiled and rendered ----

let sceneReady = false;
const readyListeners = new Set<() => void>();

export function markHeroSceneReady() {
  if (sceneReady) return;
  sceneReady = true;
  readyListeners.forEach((listener) => listener());
  readyListeners.clear();
}

/** Clears the flag when the scene unmounts so a remount reveals again. */
export function resetHeroSceneReady() {
  sceneReady = false;
}

export function onHeroSceneReady(listener: () => void): () => void {
  if (sceneReady) {
    listener();
    return () => {};
  }
  readyListeners.add(listener);
  return () => {
    readyListeners.delete(listener);
  };
}

/**
 * Where the eagle currently is (world space), written by HeroEagle every
 * frame. The camera rig leans its aim toward it, so the camera follows the
 * bird's drift instead of staring at a fixed point.
 */
export const heroFocus = { x: 0, y: 0, z: 0 };
