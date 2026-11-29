"use client";

import { useCallback, useRef, type ReactNode } from "react";
import { useMotion, type MotionContext } from "@/hooks/useMotion";
import { gsap } from "@/lib/animations/gsap";
import { EASE, SCRUB } from "@/lib/animations/tokens";
import { scrollToPosition } from "@/lib/scroll/scrollTo";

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
    if (!conditions.desktop || !conditions.motion || !viewport || !track || !bar) return;

    root.dataset.mode = "horizontal";
    track.dataset.mode = "horizontal";

    // How far the track travels: its full width minus the visible inner width.
    const distance = () => {
      const style = getComputedStyle(viewport);
      const inner = viewport.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      return Math.max(0, track.scrollWidth - inner);
    };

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

    gsap.utils.toArray<HTMLElement>("[data-track-parallax]", track).forEach((el) => {
      gsap.fromTo(
        el,
        { xPercent: 12 },
        {
          xPercent: -12,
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

    const onFocusIn = (event: FocusEvent) => {
      const item = (event.target as Element).closest<HTMLElement>("[data-track-item]");
      const st = tween.scrollTrigger;
      if (!item || !st) return;
      // The browser may try to scroll the clipped container itself; undo that.
      root.scrollLeft = 0;
      const ratio = Math.min(1, Math.max(0, (item.offsetLeft - viewport.clientWidth * 0.1) / (distance() || 1)));
      scrollToPosition(st.start + ratio * (st.end - st.start));
    };
    track.addEventListener("focusin", onFocusIn);

    return () => {
      track.removeEventListener("focusin", onFocusIn);
      delete root.dataset.mode;
      delete track.dataset.mode;
    };
  }, []);

  useMotion(rootRef, setup);

  return (
    <div
      ref={rootRef}
      className="group flex flex-col data-[mode=horizontal]:h-svh data-[mode=horizontal]:justify-center data-[mode=horizontal]:overflow-hidden"
    >
      {intro}
      <div ref={viewportRef} className="gutter">
        <ul ref={trackRef} aria-label={label} className="h-track">
          {children}
        </ul>
      </div>
      <div aria-hidden className="gutter mt-10 hidden group-data-[mode=horizontal]:block">
        <div className="h-px w-full bg-line">
          <span ref={barRef} className="block h-px w-full origin-left scale-x-0 bg-accent" />
        </div>
      </div>
    </div>
  );
}
