"use client";

import { useEffect, useRef, useState } from "react";
import { profile } from "@/data/profile";
import { gsap, refreshScroll, ScrollTrigger } from "@/lib/animations/gsap";
import { prefersReducedMotion } from "@/lib/animations/media";
import { DURATION, EASE } from "@/lib/animations/tokens";
import { getLenis } from "@/lib/scroll/lenis";
import { consumeSavedScroll, restoreScroll } from "@/lib/scroll/restoration";
import { scrollToPosition, scrollToTarget } from "@/lib/scroll/scrollTo";
import { markSiteReady } from "@/lib/utils/siteReady";

const SEEN_KEY = "caleb:preloader-seen";
/** Long enough for the brand mark to register on a first visit — no more. */
const FIRST_VISIT_MIN_MS = 900;
/** Never wait on slow font files longer than this. */
const FONT_WAIT_MAX_MS = 2500;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function hasSeenPreloader(): boolean {
  try {
    return window.sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

function rememberPreloader() {
  try {
    window.sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Storage unavailable (private mode): the preloader just shows again.
  }
}

/**
 * Branded entrance.
 *
 * Waits only for real readiness (hydration + web fonts + window load,
 * capped at 2.5 s), with a
 * short minimum on the first visit of a session and none afterwards or
 * under reduced motion. There is no fake percentage. It is server-rendered,
 * so it covers the page from the first paint; a CSS failsafe removes it even
 * if JavaScript never runs. Its exit fires `markSiteReady`, which starts the
 * hero intro and lets the 3D scene load.
 */
export function Preloader() {
  const ref = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // If the CSS failsafe already hid it, finish without animating.
    const alreadyHidden = getComputedStyle(el).visibility === "hidden";
    el.dataset.state = "controlled";

    const reduced = prefersReducedMotion();
    const minDelay = reduced || hasSeenPreloader() || alreadyHidden ? 0 : FIRST_VISIT_MIN_MS;
    const fonts = document.fonts?.ready ?? Promise.resolve();
    // ScrollTrigger finishes laying out pin spacing on window "load"; a
    // restored scroll position needs the final page height.
    const loaded =
      document.readyState === "complete"
        ? Promise.resolve()
        : new Promise<void>((resolve) => window.addEventListener("load", () => resolve(), { once: true }));

    let cancelled = false;
    let tl: gsap.core.Timeline | null = null;
    getLenis()?.stop();

    Promise.all([Promise.race([Promise.all([fonts, loaded]), wait(FONT_WAIT_MAX_MS)]), wait(minDelay)]).then(() => {
      if (cancelled) return;

      // Final layout (fonts in) before measuring; honour deep links.
      refreshScroll();
      // A reload returns to where the visitor was (like native browsers);
      // otherwise a deep link (#chapter) wins. Both are re-applied while
      // ScrollTrigger finishes laying out pins.
      const saved = consumeSavedScroll();
      const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      const isReload = navigation?.type === "reload";
      const onRefresh = (listener: () => void) => {
        ScrollTrigger.addEventListener("refresh", listener);
        return () => ScrollTrigger.removeEventListener("refresh", listener);
      };
      if (saved !== null && (isReload || !window.location.hash)) {
        restoreScroll(saved, (y) => scrollToPosition(y, { immediate: true }), onRefresh);
      } else if (window.location.hash) {
        const hash = window.location.hash;
        restoreScroll(0, () => scrollToTarget(hash, { immediate: true }), onRefresh);
      }

      const finish = () => {
        rememberPreloader();
        getLenis()?.start();
        setDone(true);
      };

      if (alreadyHidden) {
        markSiteReady();
        finish();
        return;
      }

      tl = gsap.timeline({ onComplete: finish });
      if (reduced) {
        tl.to(el, { autoAlpha: 0, duration: 0.3, ease: "none" }).add(markSiteReady, 0);
      } else {
        tl.to('[data-preloader="content"]', { yPercent: -40, autoAlpha: 0, duration: DURATION.base, ease: EASE.inOut })
          .fromTo(
            el,
            { clipPath: "inset(0% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 100% 0%)", duration: DURATION.slow, ease: EASE.inOut },
            0.2,
          )
          // The hero intro overlaps the curtain so the hand-off feels continuous.
          .add(markSiteReady, 0.55);
      }
    });

    return () => {
      cancelled = true;
      tl?.kill();
      getLenis()?.start();
    };
  }, []);

  if (done) return null;

  return (
    <div
      ref={ref}
      aria-hidden
      data-state="idle"
      className="preloader fixed inset-0 z-(--z-preloader) flex items-center justify-center bg-bg"
    >
      <div data-preloader="content" className="gutter w-full max-w-xl">
        <div className="flex items-baseline justify-between gap-6">
          <p className="font-display text-3xl font-medium tracking-tight">
            {profile.firstName}
            <span className="text-accent">.</span>
          </p>
          <p className="label">{profile.company}</p>
        </div>
        <div className="my-5 h-px w-full bg-line">
          <div className="preloader__line h-px w-full bg-accent shadow-[0_0_16px_var(--color-glow)]" />
        </div>
        <p className="label flex gap-5">
          {profile.philosophy.map((word) => (
            <span key={word} className="preloader__word">
              {word}
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}
