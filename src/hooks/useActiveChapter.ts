"use client";

import { useEffect, useState } from "react";
import { chapters, type ChapterId } from "@/data/navigation";

/**
 * The chapter currently crossing the middle of the viewport.
 *
 * Uses IntersectionObserver rather than ScrollTrigger: it is native, never
 * goes stale when pinned sections add spacing, and only fires when the
 * active chapter actually changes (8 state updates per full scroll, not one
 * per frame).
 */
export function useActiveChapter(): ChapterId {
  const [active, setActive] = useState<ChapterId>(chapters[0].id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive((entry.target as HTMLElement).dataset.chapter as ChapterId);
          }
        }
      },
      // A 0px-tall band across the vertical centre of the viewport.
      { rootMargin: "-50% 0px -50% 0px" },
    );

    chapters.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return active;
}
