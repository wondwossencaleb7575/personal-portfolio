import type Lenis from "lenis";

/**
 * Holder for the single application-level Lenis instance.
 * SmoothScroll is the only writer; everything else reads via getLenis().
 * `null` means native scrolling (reduced motion, or before mount).
 */
let instance: Lenis | null = null;

export function getLenis(): Lenis | null {
  return instance;
}

export function setLenis(lenis: Lenis | null) {
  instance = lenis;
}
