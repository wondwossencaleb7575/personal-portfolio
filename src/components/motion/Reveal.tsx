"use client";

import { useCallback, useRef, type ElementType, type ReactNode } from "react";
import { useMotion, type MotionContext } from "@/hooks/useMotion";
import { gsap } from "@/lib/animations/gsap";
import { DURATION, STAGGER } from "@/lib/animations/tokens";

type RevealVariant = "up" | "fade" | "stagger" | "lines";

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
 * - `up` / `fade`: the element itself.
 * - `stagger`: its direct children in sequence.
 * - `lines`: the site's signature heading entrance — every `[data-line]`
 *   rises out of its `.line-mask`, `[data-rule]` draws from the left and
 *   `[data-fade]` elements follow.
 * Content is fully visible without JavaScript and under reduced motion.
 */
export function Reveal({ as: Tag = "div", variant = "up", delay = 0, className, children }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  const setup = useCallback(
    ({ root, conditions }: MotionContext) => {
      if (!conditions.motion) return;
      if (variant === "lines") {
        const lines = root.querySelectorAll("[data-line]");
        const rules = root.querySelectorAll("[data-rule]");
        const fades = root.querySelectorAll("[data-fade]");
        const tl = gsap.timeline({ delay, scrollTrigger: { trigger: root, start: "top 82%", once: true } });
        // Only animate what this heading actually has (no empty-target tweens).
        if (lines.length) tl.from(lines, { yPercent: 112, duration: DURATION.cinematic, stagger: STAGGER.lines }, 0);
        if (rules.length) tl.from(rules, { scaleX: 0, transformOrigin: "0% 50%", duration: DURATION.slow }, 0.1);
        if (fades.length) tl.from(fades, { autoAlpha: 0, y: 16, duration: DURATION.slow, stagger: STAGGER.items }, 0.35);
        return;
      }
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
