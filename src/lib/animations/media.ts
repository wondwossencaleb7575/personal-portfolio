/**
 * Responsive + motion-preference conditions shared by every animated scene.
 * Breakpoints match Tailwind's `md` (768px) and `lg` (1024px).
 */
export const MQ = {
  motion: "(prefers-reduced-motion: no-preference)",
  reduce: "(prefers-reduced-motion: reduce)",
  mobile: "(max-width: 767.98px)",
  tablet: "(min-width: 768px) and (max-width: 1023.98px)",
  desktop: "(min-width: 1024px)",
} as const;

/** Passed to gsap.matchMedia().add() so scenes rebuild when any change. */
export const SCENE_CONDITIONS = MQ;

export type SceneConditions = { [K in keyof typeof MQ]: boolean };

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia(MQ.reduce).matches;
}
