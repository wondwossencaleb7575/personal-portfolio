"use client";

import { useCallback, useRef, type ElementType, type ReactNode } from "react";
import { useMotion, type MotionContext } from "@/hooks/useMotion";
import { gsap } from "@/lib/animations/gsap";
import { DURATION, STAGGER } from "@/lib/animations/tokens";

type RevealVariant = "up" | "fade" | "stagger";

interface RevealProps {
  as?: ElementType;
  variant?: RevealVariant;
  /** Seconds to wait after the element enters. */
  delay?: number;
  className?: string;
  children: ReactNode;
}

/**
 * Plays a one-time entrance when the element scrolls into view.
 * `stagger` animates the direct children in sequence. Content is fully
 * visible without JavaScript and under reduced motion.
 */
export function Reveal({ as: Tag = "div", variant = "up", delay = 0, className, children }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  const setup = useCallback(
    ({ root, conditions }: MotionContext) => {
      if (!conditions.motion) return;
      const targets = variant === "stagger" ? root.children : root;
      gsap.from(targets, {
        autoAlpha: 0,
        y: variant === "fade" ? 0 : 36,
        duration: DURATION.slow,
        delay,
        stagger: variant === "stagger" ? STAGGER.items : 0,
        scrollTrigger: { trigger: root, start: "top 85%", once: true },
      });
    },
    [variant, delay],
  );

  useMotion(ref, setup);

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  );
}
