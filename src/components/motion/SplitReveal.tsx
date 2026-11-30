"use client";

import { useCallback, useRef, type ElementType, type ReactNode } from "react";
import { useMotion, type MotionContext } from "@/hooks/useMotion";
import { gsap, SplitText } from "@/lib/animations/gsap";
import { DURATION, EASE } from "@/lib/animations/tokens";

type SplitMode = "chars" | "words-scrub";

interface SplitRevealProps {
  as?: ElementType;
  mode: SplitMode;
  id?: string;
  className?: string;
  children: ReactNode;
}

/**
 * Selective, mask-based typography — used for a few moments only.
 *
 * - `chars`: each character rises out of its own mask in a quick cascade
 *   (display headings). The element keeps an aria-label of its full text,
 *   so screen readers never hear it letter by letter.
 * - `words-scrub`: words brighten from 55% (still AA contrast) to full as the passage scrolls
 *   through the reading line — a reading highlight for one key paragraph.
 *   Words stay real text (no aria rewrite needed).
 *
 * Text is fully present in the HTML; nothing is split without JavaScript or
 * under reduced motion, and `autoSplit` re-splits after font loads/resizes
 * so lines never break differently from the unsplit layout (no shift).
 */
export function SplitReveal({ as: Tag = "div", mode, id, className, children }: SplitRevealProps) {
  const ref = useRef<HTMLElement>(null);

  const setup = useCallback(
    ({ root, conditions }: MotionContext) => {
      if (!conditions.motion) return;
      const split = SplitText.create(root, {
        type: mode === "chars" ? "lines,words,chars" : "words",
        mask: mode === "chars" ? "chars" : undefined,
        aria: mode === "chars" ? "auto" : "none",
        autoSplit: true,
        onSplit: (self) =>
          mode === "chars"
            ? gsap.from(self.chars, {
                yPercent: 110,
                duration: DURATION.slow,
                ease: EASE.out,
                stagger: { each: 0.025, from: "start" },
                scrollTrigger: { trigger: root, start: "top 80%", once: true },
              })
            : gsap.fromTo(
                self.words,
                // 0.55 keeps unread words at 5.5:1 contrast (WCAG AA) — a highlight, never hidden text.
                { opacity: 0.55 },
                {
                  opacity: 1,
                  ease: "none",
                  stagger: 0.08,
                  scrollTrigger: { trigger: root, start: "top 78%", end: "bottom 45%", scrub: true },
                },
              ),
      });
      return () => split.revert();
    },
    [mode],
  );

  useMotion(ref, setup);

  return (
    <Tag ref={ref} id={id} className={className}>
      {children}
    </Tag>
  );
}
