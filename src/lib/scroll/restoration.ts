/**
 * Scroll restoration that survives pinned sections.
 *
 * The browser's own restoration runs before GSAP has laid out pin spacing,
 * so it lands in the wrong place. Instead: take over restoration, remember
 * the position when the page is hidden (reload, tab close, bfcache), and
 * restore it once — after the layout is final, behind the preloader.
 */
const key = () => `caleb:scroll:${window.location.pathname}`;

export function takeOverScrollRestoration(): () => void {
  if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
  const save = () => {
    try {
      window.sessionStorage.setItem(key(), String(Math.round(window.scrollY)));
    } catch {
      // Storage unavailable: a reload simply starts at the top.
    }
  };
  window.addEventListener("pagehide", save);
  return () => window.removeEventListener("pagehide", save);
}

/** The saved position for this page, consumed once (null if none). */
export function consumeSavedScroll(): number | null {
  try {
    const value = window.sessionStorage.getItem(key());
    window.sessionStorage.removeItem(key());
    const y = value === null ? NaN : Number(value);
    return Number.isFinite(y) && y > 0 ? y : null;
  } catch {
    return null;
  }
}

/**
 * Restore `y`, and keep honouring it while the layout is still settling:
 * ScrollTrigger may re-lay out pins (changing the page height) shortly
 * after load, which would clamp or shift the position. Every refresh in the
 * next few seconds re-applies it — until the visitor scrolls themselves.
 */
export function restoreScroll(
  y: number,
  apply: (y: number) => void,
  onRefresh: (listener: () => void) => () => void,
  settleMs = 3000,
) {
  apply(y);
  const reapply = () => apply(y);
  const offRefresh = onRefresh(reapply);
  const stop = () => {
    offRefresh();
    window.clearTimeout(timer);
    ["wheel", "touchstart", "keydown", "pointerdown"].forEach((type) => window.removeEventListener(type, stop));
  };
  const timer = window.setTimeout(stop, settleMs);
  ["wheel", "touchstart", "keydown", "pointerdown"].forEach((type) => window.addEventListener(type, stop, { passive: true, once: true }));
}
