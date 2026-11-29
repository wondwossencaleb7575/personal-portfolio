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

/**
 * Resolvers let components with non-linear layouts (a pinned horizontal
 * track) say where the page must scroll to reveal one of their elements.
 * Return a page y, or null to fall back to the element's own position.
 */
type ScrollResolver = (el: HTMLElement) => number | null;
const resolvers = new Set<ScrollResolver>();

export function registerScrollResolver(resolver: ScrollResolver): () => void {
  resolvers.add(resolver);
  return () => {
    resolvers.delete(resolver);
  };
}

function resolvedY(el: HTMLElement): number | null {
  for (const resolver of resolvers) {
    const y = resolver(el);
    if (y !== null) return y;
  }
  return null;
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
  const custom = resolvedY(el);
  const top = custom ?? el.getBoundingClientRect().top + window.scrollY;
  if (lenis) {
    // Duration scales gently with distance so long jumps don't feel abrupt.
    const distance = Math.abs(top - window.scrollY);
    const duration = immediate ? 0 : Math.min(2.4, 0.9 + distance / 4000);
    lenis.scrollTo(top, { immediate, force: true, duration, easing: easeInOutQuart, onComplete: done });
  } else {
    window.scrollTo({ top, behavior: immediate || prefersReducedMotion() ? "auto" : "smooth" });
    done();
  }

  if (updateHash && el.id) {
    window.history.replaceState(null, "", `#${el.id}`);
  }
  return true;
}
