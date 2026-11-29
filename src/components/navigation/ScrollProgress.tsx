"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/animations/gsap";
import { subscribeScroll } from "@/lib/scroll/scrollState";

/**
 * A hairline across the top of the viewport showing how far through the
 * whole story the visitor is. Written straight to the DOM per frame — no
 * React renders. Decorative: the nav's chapter indicator carries the
 * readable position.
 */
export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    const setScale = gsap.quickSetter(bar, "scaleX");
    return subscribeScroll(({ progress }) => setScale(progress));
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[calc(var(--z-menu)+2)] h-0.5">
      <div ref={barRef} className="h-full w-full origin-left scale-x-0 bg-accent shadow-[0_0_12px_var(--color-glow)]" />
    </div>
  );
}
