/**
 * Motion language. Mirrors the CSS motion tokens in src/styles/tokens.css
 * so CSS transitions and GSAP timelines feel like one system.
 */
export const EASE = {
  /** Default entrance: fast start, long soft landing. */
  out: "expo.out",
  /** Curtains, overlays and large transforms. */
  inOut: "power4.inOut",
  /** Scroll-linked (scrubbed) motion must be linear; scrub adds smoothing. */
  scrub: "none",
} as const;

export const DURATION = {
  fast: 0.25,
  base: 0.6,
  slow: 1.1,
  cinematic: 1.6,
} as const;

export const STAGGER = {
  chars: 0.035,
  lines: 0.09,
  items: 0.08,
} as const;

/** Scrub smoothing (seconds of catch-up) for pinned and parallax scenes. */
export const SCRUB = {
  tight: 0.4,
  smooth: 0.8,
} as const;
