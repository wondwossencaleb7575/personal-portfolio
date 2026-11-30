/**
 * Quality tiers for the WebGL hero. Decided once when the scene mounts.
 *
 * - high:   desktop — full dust field, light shafts.
 * - medium: tablets, touch laptops, 4-core machines — fewer particles.
 * - low:    phones and low-power devices — no shafts,
 *           fewer particles, lower pixel ratio, no MSAA.
 *
 * The eagle footage follows the *screen*, not the tier: any laptop- or
 * desktop-width screen with a fine pointer gets the large encoding (sharp on
 * Retina, and easy to decode for any laptop); tablets and phones get the
 * standard one.
 *
 * `?quality=high|medium|low` in the URL overrides detection (debugging and
 * visual QA).
 */
export type QualityTier = "high" | "medium" | "low";

export interface QualitySettings {
  tier: QualityTier;
  /** Device-pixel-ratio range handed to the R3F Canvas. */
  dpr: [number, number];
  antialias: boolean;
  /** Which encoding of the eagle footage to stream (see lib/three/eagle.ts). */
  eagle: "large" | "standard";
  particles: number;
  shafts: boolean;
}

export const QUALITY: Record<QualityTier, QualitySettings> = {
  high: { tier: "high", dpr: [1, 1.75], antialias: true, eagle: "large", particles: 420, shafts: true },
  medium: { tier: "medium", dpr: [1, 1.5], antialias: true, eagle: "standard", particles: 240, shafts: true },
  low: { tier: "low", dpr: [1, 1.25], antialias: false, eagle: "standard", particles: 110, shafts: false },
};

interface NavigatorWithMemory extends Navigator {
  deviceMemory?: number;
}

function override(): QualityTier | null {
  const value = new URLSearchParams(window.location.search).get("quality");
  return value === "high" || value === "medium" || value === "low" ? value : null;
}

export function detectQuality(): QualitySettings {
  if (typeof window === "undefined") return QUALITY.low;
  const forced = override();
  if (forced) return QUALITY[forced];

  const nav = navigator as NavigatorWithMemory;
  const width = window.innerWidth;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 4;

  const eagle = width >= 1024 && !coarse ? "large" : "standard";
  if (width < 768 || memory <= 2 || cores <= 2) return { ...QUALITY.low, eagle };
  if (width < 1024 || coarse || cores <= 4) return { ...QUALITY.medium, eagle };
  return QUALITY.high;
}

/**
 * Frame-time watchdog: if the average frame rate stays below `minFps`, the
 * caller lowers the pixel ratio one step. Never raises it again, so it
 * can't oscillate.
 */
export function createFrameBudget({ minFps = 45, windowSeconds = 1.5 } = {}) {
  let elapsed = 0;
  let frames = 0;
  return {
    /** Feed each frame's delta (seconds). Returns true when quality should drop. */
    tick(delta: number): boolean {
      elapsed += delta;
      frames += 1;
      if (elapsed < windowSeconds) return false;
      const fps = frames / elapsed;
      elapsed = 0;
      frames = 0;
      return fps < minFps;
    },
  };
}
