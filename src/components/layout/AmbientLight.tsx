"use client";

import { useActiveChapter } from "@/hooks/useActiveChapter";

/**
 * One faint, fixed pool of blue light behind the whole page that drifts to
 * a new position as each chapter takes over — the thread that makes eight
 * chapters feel like one lit space. CSS-only motion (registered custom
 * properties, see globals.css); positions per chapter live in CSS.
 * Decorative and below all content; its intensity never affects contrast.
 */
export function AmbientLight() {
  const active = useActiveChapter();
  return <div aria-hidden className="ambient" data-ambient={active} />;
}
