"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { gsap, refreshScroll, ScrollTrigger } from "@/lib/animations/gsap";
import { MQ } from "@/lib/animations/media";
import { getLenis, setLenis } from "@/lib/scroll/lenis";
import { takeOverScrollRestoration } from "@/lib/scroll/restoration";
import { updateScrollState } from "@/lib/scroll/scrollState";
import { scrollToTarget } from "@/lib/scroll/scrollTo";

/**
 * The application's scrolling engine. Mounted exactly once (in SiteShell).
 *
 * 1. Creates the single Lenis instance and drives it from GSAP's ticker, so
 *    Lenis, ScrollTrigger and every tween share one clock — no double rAF.
 * 2. Feeds Lenis scroll events into ScrollTrigger.update.
 * 3. Publishes scroll progress / velocity / direction to scrollState.
 * 4. Routes every same-page `#hash` link through scrollToTarget, so anchors
 *    work with smooth scrolling, pinned spacing and focus management.
 * 5. Falls back to native scrolling when reduced motion is preferred, and
 *    switches live if that preference changes.
 * 6. Takes over scroll restoration (lib/scroll/restoration.ts) so a reload
 *    returns to the same place even with pinned sections.
 */
export function SmoothScroll() {
  useEffect(() => {
    const reduceQuery = window.matchMedia(MQ.reduce);
    const raf = (time: number) => getLenis()?.raf(time * 1000);

    const start = () => {
      if (getLenis() || reduceQuery.matches) return;
      const lenis = new Lenis({
        autoRaf: false,
        anchors: false, // handled below so focus + hash stay correct
        lerp: 0.085,
        wheelMultiplier: 1,
        smoothWheel: true,
        syncTouch: false, // touch devices keep native momentum
      });
      lenis.on("scroll", ScrollTrigger.update);
      setLenis(lenis);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
    };

    const stop = () => {
      const lenis = getLenis();
      if (!lenis) return;
      gsap.ticker.remove(raf);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      setLenis(null);
    };

    start();

    const onPreferenceChange = () => {
      stop();
      start();
      refreshScroll();
    };
    reduceQuery.addEventListener("change", onPreferenceChange);

    // One document-wide trigger publishes scroll values for everyone else.
    const tracker = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) =>
        updateScrollState({
          y: self.scroll(),
          progress: self.progress,
          velocity: self.getVelocity(),
          direction: self.direction === -1 ? -1 : 1,
        }),
    });

    // Lenis caches the scrollable height; re-measure whenever ScrollTrigger
    // re-lays out (pins add spacing), so programmatic jumps are never clamped
    // to a stale limit.
    const resizeLenis = () => getLenis()?.resize();
    ScrollTrigger.addEventListener("refresh", resizeLenis);
    // QA (`?debug3d`): count full ScrollTrigger re-layouts, the costliest load work.
    const debug = new URLSearchParams(window.location.search).has("debug3d");
    const countRefresh = () => {
      const w = window as Window & { __stRefreshes?: number[] };
      (w.__stRefreshes ??= []).push(Math.round(performance.now()));
    };
    if (debug) ScrollTrigger.addEventListener("refresh", countRefresh);

    // Late font loads (after the preloader's capped wait) change text
    // metrics: refresh once more if that happens. Window "load" needs no
    // handler — ScrollTrigger refreshes on load itself, and the preloader
    // refreshes after fonts + load.
    let cancelled = false;
    let fontsSettled = false;
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    fontsReady.then(() => {
      fontsSettled = true;
    });
    const lateFonts = window.setTimeout(() => {
      if (fontsSettled) return; // already covered by the preloader's refresh
      fontsReady.then(() => !cancelled && refreshScroll());
    }, 2600);

    const releaseRestoration = takeOverScrollRestoration();

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href^='#']");
      if (!(link instanceof HTMLAnchorElement)) return;
      const hash = link.getAttribute("href") ?? "";
      if (hash.length < 2) return;
      if (scrollToTarget(hash, { focus: true, updateHash: true })) event.preventDefault();
    };
    document.addEventListener("click", onClick);

    return () => {
      cancelled = true;
      window.clearTimeout(lateFonts);
      releaseRestoration();
      ScrollTrigger.removeEventListener("refresh", resizeLenis);
      ScrollTrigger.removeEventListener("refresh", countRefresh);
      document.removeEventListener("click", onClick);
      reduceQuery.removeEventListener("change", onPreferenceChange);
      tracker.kill();
      stop();
    };
  }, []);

  return null;
}
