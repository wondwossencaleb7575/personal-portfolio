"use client";

import { useCallback, useRef, type ReactNode } from "react";
import { useMotion, type MotionContext } from "@/hooks/useMotion";
import { gsap, ScrollTrigger } from "@/lib/animations/gsap";
import { DURATION, EASE, SCRUB } from "@/lib/animations/tokens";
import { registerScrollResolver, scrollToPosition } from "@/lib/scroll/scrollTo";

interface HorizontalTrackProps {
  /** Content shown above the track (chapter label, heading). */
  intro?: ReactNode;
  /** Accessible name for the list of items. */
  label: string;
  children: ReactNode;
}

/**
 * A reusable horizontal scroll sequence.
 *
 * Desktop + motion allowed: the block pins and vertical scroll drives the
 * track sideways. Items marked `data-track-parallax` drift within their
 * panels using `containerAnimation`.
 * Everywhere else (mobile, tablet, reduced motion, no JS): a plain
 * vertical stack with natural scrolling — no horizontal gestures forced.
 *
 * Keyboard focus inside the pinned track scrolls the page to bring the
 * focused item into view, instead of the browser scrolling a clipped box.
 */
export function HorizontalTrack({ intro, label, children }: HorizontalTrackProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);

  const setup = useCallback(({ root, conditions }: MotionContext) => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const bar = barRef.current;
    if (!viewport || !track || !bar) return;
    const items = gsap.utils.toArray<HTMLElement>("[data-track-item]", track);
    const reveals = gsap.utils.toArray<HTMLElement>("[data-track-reveal]", track);

    // Phones, tablets: natural vertical list; images still open as they arrive.
    if (!conditions.desktop || !conditions.motion) {
      if (!conditions.motion) return;
      reveals.forEach((el) => {
        gsap.from(el, {
          clipPath: "inset(0% 0% 100% 0%)",
          duration: DURATION.cinematic,
          ease: EASE.inOut,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });
      return;
    }

    root.dataset.mode = "horizontal";
    track.dataset.mode = "horizontal";

    // How far the track travels: its full width minus the visible inner width.
    const inner = () => {
      const style = getComputedStyle(viewport);
      return viewport.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
    };
    const distance = () => Math.max(0, track.scrollWidth - inner());

    const tween = gsap.to(track, {
      x: () => -distance(),
      ease: EASE.scrub,
      scrollTrigger: {
        trigger: root,
        start: "top top",
        end: () => `+=${distance()}`,
        pin: true,
        scrub: SCRUB.tight,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => gsap.set(bar, { scaleX: self.progress }),
      },
    });

    // Depth: visuals drift inside their frames as the track moves.
    gsap.utils.toArray<HTMLElement>("[data-track-parallax]", track).forEach((el) => {
      gsap.fromTo(
        el,
        { xPercent: 8 },
        {
          xPercent: -8,
          ease: EASE.scrub,
          scrollTrigger: {
            trigger: el.closest("[data-track-item]") ?? el,
            containerAnimation: tween,
            start: "left right",
            end: "right left",
            scrub: true,
          },
        },
      );
    });

    // Cinematic entrances: each item's image wipes open as it slides in.
    reveals.forEach((el) => {
      gsap.fromTo(
        el,
        { clipPath: "inset(0% 100% 0% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          ease: "power2.out",
          scrollTrigger: {
            trigger: el.closest("[data-track-item]") ?? el,
            containerAnimation: tween,
            start: "left 95%",
            end: "left 45%",
            scrub: true,
          },
        },
      );
    });

    // Live counter ("02 / 05 — Title") for whichever item is centred.
    const counterIndex = root.querySelector<HTMLElement>("[data-counter-index]");
    const counterTitle = root.querySelector<HTMLElement>("[data-counter-title]");
    const setCounter = (i: number) => {
      if (counterIndex) counterIndex.textContent = String(i + 1).padStart(2, "0");
      if (counterTitle) counterTitle.textContent = items[i]?.dataset.trackTitle ?? "";
      items.forEach((item, j) => (item.dataset.current = String(i === j)));
    };
    items.forEach((item, i) => {
      ScrollTrigger.create({
        trigger: item,
        containerAnimation: tween,
        start: "left 60%",
        end: "right 60%",
        onToggle: (self) => self.isActive && setCounter(i),
      });
    });
    setCounter(0);

    // Where the page must scroll for an item to sit in view (keyboard focus, #links).
    const positionOf = (item: HTMLElement) => {
      const st = tween.scrollTrigger;
      if (!st) return null;
      const centred = item.offsetLeft - (inner() - item.offsetWidth) / 2;
      const ratio = Math.min(1, Math.max(0, centred / (distance() || 1)));
      return st.start + ratio * (st.end - st.start);
    };
    const unregister = registerScrollResolver((el) => {
      const item = el.closest<HTMLElement>("[data-track-item]");
      return item && track.contains(item) ? positionOf(item) : null;
    });

    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      const item = target.closest<HTMLElement>("[data-track-item]");
      if (!item) return;
      // Already fully in view (e.g. focus returning from a project dialog): don't move.
      const r = target.getBoundingClientRect();
      if (r.left >= 0 && r.right <= window.innerWidth && r.top >= 0 && r.bottom <= window.innerHeight) return;
      // The browser may try to scroll the clipped container itself; undo that.
      root.scrollLeft = 0;
      const y = positionOf(item);
      if (y !== null && Math.abs(window.scrollY - y) > 4) scrollToPosition(y);
    };
    track.addEventListener("focusin", onFocusIn);

    return () => {
      unregister();
      track.removeEventListener("focusin", onFocusIn);
      items.forEach((item) => delete item.dataset.current);
      delete root.dataset.mode;
      delete track.dataset.mode;
    };
  }, []);

  useMotion(rootRef, setup);

  return (
    <div
      ref={rootRef}
      className="group flex flex-col data-[mode=horizontal]:h-svh data-[mode=horizontal]:justify-[safe_center] data-[mode=horizontal]:overflow-hidden"
    >
      {intro}
      <div ref={viewportRef} className="gutter">
        <ul ref={trackRef} aria-label={label} className="h-track">
          {children}
        </ul>
      </div>
      <div aria-hidden className="gutter mt-6 hidden group-data-[mode=horizontal]:block">
        <div className="h-px w-full bg-line">
          <span ref={barRef} className="block h-px w-full origin-left scale-x-0 bg-accent" />
        </div>
      </div>
    </div>
  );
}
