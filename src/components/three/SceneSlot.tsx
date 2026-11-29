"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { onSiteReady } from "@/lib/utils/siteReady";
import { supportsWebGL } from "@/lib/utils/webgl";
import { SceneFallback } from "./SceneFallback";

// three.js + R3F live in their own chunk and never block first render.
const SceneCanvas = dynamic(() => import("./SceneCanvas"), { ssr: false });

type Mode = "pending" | "webgl" | "fallback";

/**
 * Decides whether — and when — the WebGL scene loads.
 * The CSS fallback always renders; the canvas is requested only after the
 * site is revealed and the browser is idle, and only if WebGL exists.
 * A lost GPU context drops back to the fallback cleanly.
 */
export function SceneSlot() {
  const [mode, setMode] = useState<Mode>("pending");

  useEffect(() => {
    let idleHandle: number | undefined;
    const stopWaiting = onSiteReady(() => {
      const decide = () => setMode(supportsWebGL() ? "webgl" : "fallback");
      idleHandle =
        typeof window.requestIdleCallback === "function"
          ? window.requestIdleCallback(decide, { timeout: 1500 })
          : window.setTimeout(decide, 200);
    });
    return () => {
      stopWaiting();
      if (idleHandle === undefined) return;
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idleHandle);
      else window.clearTimeout(idleHandle);
    };
  }, []);

  const handleContextLost = useCallback(() => setMode("fallback"), []);

  return (
    <div aria-hidden className="absolute inset-0" data-scene-mode={mode}>
      <SceneFallback />
      {mode === "webgl" && <SceneCanvas onContextLost={handleContextLost} />}
    </div>
  );
}
