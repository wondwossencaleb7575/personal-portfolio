"use client";

import { useRef, type ReactNode } from "react";
import { useMotion } from "@/hooks/useMotion";
import { arrivalAnimation } from "./ArrivalAnimations";

/**
 * Client boundary for the Arrival chapter: the element that pins, and the
 * scope of the hero choreography. Children stay server-rendered.
 */
export function HeroTimeline({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useMotion(ref, arrivalAnimation);
  return (
    <div ref={ref} className={className} data-scene="arrival">
      {children}
    </div>
  );
}
