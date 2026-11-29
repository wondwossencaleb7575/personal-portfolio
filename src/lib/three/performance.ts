/**
 * Quality tiers for the WebGL hero. Decided once when the scene mounts.
 *
 * - high:   desktop — transmission glass, full particle field, light shafts.
 * - medium: tablets, touch laptops — half-resolution transmission, fewer particles.
 * - low:    phones and low-power devices — no transmission pass, no shafts,
 *           fewer blades and particles, lower pixel ratio, no MSAA.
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
  /** Real refractive glass (extra render pass) vs. a cheap translucent material. */
  transmission: boolean;
  transmissionScale: number;
  blades: number;
  particles: number;
  shafts: boolean;
  /** Tubular segments for the orbital rings. */
  ringSegments: number;
}

export const QUALITY: Record<QualityTier, QualitySettings> = {
  high: {
    tier: "high",
    dpr: [1, 1.75],
    antialias: true,
    transmission: true,
    transmissionScale: 1,
    blades: 12,
    particles: 520,
    shafts: true,
    ringSegments: 220,
  },
  medium: {
    tier: "medium",
    dpr: [1, 1.5],
    antialias: true,
    transmission: true,
    transmissionScale: 0.5,
    blades: 12,
    particles: 280,
    shafts: true,
    ringSegments: 160,
  },
  low: {
    tier: "low",
    dpr: [1, 1.25],
    antialias: false,
    transmission: false,
    transmissionScale: 0.5,
    blades: 10,
    particles: 120,
    shafts: false,
    ringSegments: 110,
  },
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

  if (width < 768 || memory <= 2 || cores <= 2) return QUALITY.low;
  if (width < 1024 || coarse || cores <= 4) return QUALITY.medium;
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
