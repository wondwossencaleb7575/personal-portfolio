/**
 * The only place GSAP plugins are registered and configured.
 * Always import gsap / ScrollTrigger from here, never from "gsap" directly,
 * so registration is guaranteed before any animation is created.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { DURATION, EASE } from "./tokens";

let registered = false;

function register() {
  if (registered || typeof window === "undefined") return;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.defaults({ ease: EASE.out, duration: DURATION.base });
  // Mobile browsers resize the viewport when the URL bar shows/hides;
  // refreshing on that would make pinned sections jump.
  ScrollTrigger.config({ ignoreMobileResize: true });
  registered = true;
}

register();

/**
 * Recalculate every ScrollTrigger in document order. Call after anything
 * that changes layout height (fonts, images, late content).
 */
export function refreshScroll() {
  if (typeof window === "undefined") return;
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
}

export { gsap, ScrollTrigger, SplitText };
