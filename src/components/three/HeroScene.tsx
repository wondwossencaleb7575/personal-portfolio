"use client";

import { useThree } from "@react-three/fiber";
import { useCallback, useEffect, useState } from "react";
import { Fog } from "three";
import { markHeroSceneReady, resetHeroSceneReady } from "@/lib/three/heroState";
import { PALETTE } from "@/lib/three/materials";
import type { QualitySettings } from "@/lib/three/performance";
import { HeroAtmosphere } from "./HeroAtmosphere";
import { HeroCamera } from "./HeroCamera";
import { HeroLighting } from "./HeroLighting";
import { HeroObject } from "./HeroObject";
import { HeroParticles } from "./HeroParticles";

/**
 * Composition root of the hero world. Owns fog and the "ready" handshake:
 * once the environment is baked, shaders are compiled asynchronously
 * (so the first visible frame doesn't hitch), then the Arrival timeline is
 * told it can play the Stage 01 reveal.
 */
export function HeroScene({ quality, animate }: { quality: QualitySettings; animate: boolean }) {
  const get = useThree((state) => state.get);
  const [environmentReady, setEnvironmentReady] = useState(false);
  const handleEnvironmentReady = useCallback(() => setEnvironmentReady(true), []);

  useEffect(() => {
    const { scene } = get();
    scene.fog = new Fog(PALETTE.bg, 9, 22);
    return () => {
      scene.fog = null;
    };
  }, [get]);

  useEffect(() => {
    if (!environmentReady) return;
    let cancelled = false;
    const { gl, scene, camera, invalidate } = get();
    gl.compileAsync(scene, camera)
      .catch(() => undefined) // compile failures surface on render; never block the reveal
      .then(() => {
        if (cancelled) return;
        invalidate();
        requestAnimationFrame(() => !cancelled && markHeroSceneReady());
      });
    return () => {
      cancelled = true;
      resetHeroSceneReady();
    };
  }, [environmentReady, get]);

  return (
    <>
      <HeroCamera animate={animate} />
      <HeroLighting onEnvironmentReady={handleEnvironmentReady} />
      {quality.shafts && <HeroAtmosphere />}
      <HeroObject quality={quality} animate={animate} />
      <HeroParticles count={quality.particles} animate={animate} />
    </>
  );
}
