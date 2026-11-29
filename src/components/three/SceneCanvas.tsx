"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { ACESFilmicToneMapping, type WebGLRenderer } from "three";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { heroPointer, heroState, type HeroState } from "@/lib/three/heroState";
import { createFrameBudget, detectQuality } from "@/lib/three/performance";
import { HeroScene } from "./HeroScene";

declare global {
  interface Window {
    /** Exposed only with `?debug3d` in the URL, for QA (renderer.info). */
    __heroGL?: WebGLRenderer;
    __heroState?: HeroState;
    __heroPointer?: typeof heroPointer;
  }
}

/**
 * Lowers the pixel ratio a step at a time if the frame rate can't hold.
 * Skips the first seconds (shader warm-up) and never goes below 1.
 */
function AdaptivePixelRatio({ max }: { max: number }) {
  const setDpr = useThree((state) => state.setDpr);
  const budget = useRef(createFrameBudget());
  const state = useRef({ dpr: Math.min(max, typeof window === "undefined" ? 1 : window.devicePixelRatio), warmup: 3 });

  useFrame((_, delta) => {
    const s = state.current;
    if (s.warmup > 0) {
      s.warmup -= delta;
      return;
    }
    if (s.dpr > 1 && budget.current.tick(delta)) {
      s.dpr = Math.max(1, s.dpr - 0.25);
      setDpr(s.dpr);
    }
  });
  return null;
}

/**
 * The WebGL host. Loaded lazily (next/dynamic, ssr: false) by SceneSlot, so
 * three.js and React Three Fiber never touch the initial bundle.
 *
 * Render loop policy:
 * - "always" while the hero is on screen and motion is allowed;
 * - "demand" (render on change only) when offscreen or under reduced motion,
 *   which leaves a still, composed frame and an idle GPU.
 */
export default function SceneCanvas({ onContextLost }: { onContextLost: () => void }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [quality] = useState(detectQuality);
  const [onScreen, setOnScreen] = useState(true);
  const reduced = useReducedMotion();
  const animate = !reduced;

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={wrapperRef}
      data-quality={quality.tier}
      className="pointer-events-none absolute inset-0 animate-[fade-in_1.2s_ease-out_both]"
    >
      <Canvas
        dpr={quality.dpr}
        camera={{ position: [0, 0, 9], fov: 30, near: 0.1, far: 60 }}
        gl={{ antialias: quality.antialias, alpha: true, powerPreference: "high-performance", stencil: false }}
        frameloop={onScreen && animate ? "always" : "demand"}
        onCreated={({ gl }) => {
          gl.toneMapping = ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
          gl.transmissionResolutionScale = quality.transmissionScale;
          gl.domElement.addEventListener("webglcontextlost", onContextLost, { once: true });
          if (new URLSearchParams(window.location.search).has("debug3d")) {
            window.__heroGL = gl;
            window.__heroState = heroState;
            window.__heroPointer = heroPointer;
          }
        }}
      >
        <HeroScene quality={quality} animate={animate} />
        {animate && <AdaptivePixelRatio max={quality.dpr[1]} />}
      </Canvas>
    </div>
  );
}
