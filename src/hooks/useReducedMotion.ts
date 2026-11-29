"use client";

import { useSyncExternalStore } from "react";
import { MQ } from "@/lib/animations/media";

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(MQ.reduce);
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

const getSnapshot = () => window.matchMedia(MQ.reduce).matches;
// Assume motion is reduced during SSR: the safe default.
const getServerSnapshot = () => true;

/**
 * Live prefers-reduced-motion value for React-level decisions
 * (e.g. whether the WebGL loop runs). GSAP scenes use useMotion instead.
 */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
