"use client";

import { useEffect, useRef } from "react";
import { subscribeScroll } from "@/lib/scroll/scrollState";

const R = 30;
const CIRCUMFERENCE = 2 * Math.PI * R;

/**
 * "Return to the origin": a link back to the hero whose ring fills with the
 * visitor's progress through the whole story. The ring is written straight
 * to the SVG per scroll update (no React renders).
 */
export function ReturnToOrigin() {
  const ring = useRef<SVGCircleElement>(null);

  useEffect(
    () =>
      subscribeScroll(({ progress }) => {
        ring.current?.setAttribute("stroke-dashoffset", String(CIRCUMFERENCE * (1 - progress)));
      }),
    [],
  );

  return (
    <a href="#arrival" className="group flex flex-col items-center gap-4 text-center" aria-label="Back to the top: return to the origin">
      <span aria-hidden className="press relative flex size-16 items-center justify-center rounded-full">
        <svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-90">
          <circle cx="32" cy="32" r={R} fill="none" stroke="var(--color-line-strong)" strokeWidth="1" />
          <circle
            ref={ring}
            cx="32"
            cy="32"
            r={R}
            fill="none"
            stroke="var(--color-accent-soft)"
            strokeWidth="1.5"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE}
          />
        </svg>
        <span className="transition-transform duration-500 ease-out-expo group-hover:-translate-y-1 group-focus-visible:-translate-y-1">↑</span>
      </span>
      <span className="label transition-colors group-hover:text-text">Return to the origin</span>
    </a>
  );
}
