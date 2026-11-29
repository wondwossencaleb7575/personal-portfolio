"use client";

import type { RefObject } from "react";
import { gsap } from "@/lib/animations/gsap";
import { SCENE_CONDITIONS, type SceneConditions } from "@/lib/animations/media";
import { useIsomorphicLayoutEffect } from "./useIsomorphicLayoutEffect";

export interface MotionContext {
  /** The scoped root element. Selector strings in GSAP calls resolve inside it. */
  root: HTMLElement;
  /** Which responsive / motion-preference conditions currently match. */
  conditions: SceneConditions;
}

/** Return a function to run extra cleanup (listeners, subscriptions). */
export type MotionSetup = (ctx: MotionContext) => void | (() => void);

/**
 * The lifecycle wrapper for all GSAP work in React.
 *
 * - Runs `setup` inside a gsap.matchMedia() scoped to `ref`, so every tween
 *   and ScrollTrigger it creates is recorded and reverted together.
 * - Re-runs `setup` automatically when a breakpoint or the reduced-motion
 *   preference changes (responsive + accessible by construction).
 * - Reverts everything on unmount: no duplicate ScrollTriggers, no leaks.
 *
 * `setup` must be stable (module-level or memoised) — a new function
 * identity rebuilds the scene.
 */
export function useMotion(ref: RefObject<HTMLElement | null>, setup: MotionSetup) {
  useIsomorphicLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;

    const mm = gsap.matchMedia(root);
    mm.add(SCENE_CONDITIONS, (context) => {
      return setup({ root, conditions: context.conditions as SceneConditions });
    });

    return () => mm.revert();
  }, [ref, setup]);
}
