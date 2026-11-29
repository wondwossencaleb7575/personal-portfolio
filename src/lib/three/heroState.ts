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
  /** Stage 01 intro: environment, lights and object fade up. */
  reveal: number;
  radius: number;
  azimuth: number;
  elevation: number;
  fov: number;
  shiftX: number;
  shiftY: number;
  /** Extra rotation of the object about Y / X, added to its idle motion. */
  spin: number;
  tilt: number;
  /** Stage 04: iris blades open. */
  open: number;
  /** Stage 04: geodesic lattice appears. */
  lattice: number;
  /** Orbital rings swing from scattered planes into alignment. */
  align: number;
  /** Inner core light. */
  glow: number;
  /** Key (white) and rim (blue) light levels. */
  key: number;
  rim: number;
  /** Particle field visibility. */
  dust: number;
}

export const HERO_DEFAULTS: Readonly<HeroState> = {
  reveal: 0,
  radius: 8.6,
  azimuth: 0.42,
  elevation: 0.16,
  fov: 30,
  shiftX: 0.2,
  shiftY: 0,
  spin: 0,
  tilt: 0,
  open: 0.12,
  lattice: 0,
  align: 0,
  glow: 0.45,
  key: 1,
  rim: 0.8,
  dust: 1,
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
