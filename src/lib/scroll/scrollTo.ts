import { prefersReducedMotion } from "@/lib/animations/media";
import { getLenis } from "./lenis";

interface ScrollToOptions {
  /** Jump without animating. */
  immediate?: boolean;
  /** Move keyboard focus to the target once it arrives (accessibility). */
  focus?: boolean;
  /** Reflect the target in the URL hash. */
  updateHash?: boolean;
}

const easeInOutQuart = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);

function focusTarget(el: HTMLElement) {
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

function resolve(target: string | HTMLElement): HTMLElement | null {
  if (typeof target !== "string") return target;
  const id = decodeURIComponent(target.replace(/^#/, ""));
  return id ? document.getElementById(id) : null;
}

/** Scroll to an absolute y position through Lenis when active, natively otherwise. */
export function scrollToPosition(y: number, { immediate = false }: { immediate?: boolean } = {}) {
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(y, { immediate, force: true, duration: 1.2, easing: easeInOutQuart });
    return;
  }
  window.scrollTo({ top: y, behavior: immediate || prefersReducedMotion() ? "auto" : "smooth" });
}

/**
 * Scroll to an element or #id. The one code path for every in-page jump:
 * nav links, the menu, the skip link and hash links in content.
 * Returns false when the target does not exist.
 */
export function scrollToTarget(
  target: string | HTMLElement,
  { immediate = false, focus = false, updateHash = false }: ScrollToOptions = {},
): boolean {
  const el = resolve(target);
  if (!el) return false;

  const done = () => {
    if (focus) focusTarget(el);
  };

  const lenis = getLenis();
  if (lenis) {
    // Duration scales gently with distance so long jumps don't feel abrupt.
    const distance = Math.abs(el.getBoundingClientRect().top);
    const duration = immediate ? 0 : Math.min(2.4, 0.9 + distance / 4000);
    lenis.scrollTo(el, { immediate, force: true, duration, easing: easeInOutQuart, onComplete: done });
  } else {
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top, behavior: immediate || prefersReducedMotion() ? "auto" : "smooth" });
    done();
  }

  if (updateHash && el.id) {
    window.history.replaceState(null, "", `#${el.id}`);
  }
  return true;
}
