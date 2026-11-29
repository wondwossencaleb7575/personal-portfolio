"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { supportsWebGL } from "@/lib/utils/webgl";
import { SceneFallback } from "./SceneFallback";

// three.js + R3F live in their own chunk and never block first render.
const SceneCanvas = dynamic(() => import("./SceneCanvas"), { ssr: false });

type Mode = "pending" | "webgl" | "fallback";

/**
 * Decides whether the WebGL hero loads.
 *
 * The canvas mounts right after hydration (on idle) so it can build its
 * environment and compile shaders *behind the preloader*; the Arrival
 * timeline only plays the Stage 01 reveal once the scene reports ready.
 * Without WebGL — or if the GPU context is lost — a static poster of the
 * object takes its place. The CSS atmosphere always sits underneath.
 */
export function SceneSlot() {
  const [mode, setMode] = useState<Mode>("pending");

  useEffect(() => {
    const decide = () => setMode(supportsWebGL() ? "webgl" : "fallback");
    if (typeof window.requestIdleCallback === "function") {
      const handle = window.requestIdleCallback(decide, { timeout: 400 });
      return () => window.cancelIdleCallback(handle);
    }
    const handle = window.setTimeout(decide, 50);
    return () => window.clearTimeout(handle);
  }, []);

  const handleContextLost = useCallback(() => setMode("fallback"), []);

  return (
    <div aria-hidden className="absolute inset-0" data-scene-mode={mode}>
      <SceneFallback poster={mode === "fallback"} />
      {mode === "webgl" && <SceneCanvas onContextLost={handleContextLost} />}
    </div>
  );
}
