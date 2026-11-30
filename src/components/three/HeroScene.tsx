"use client";

import { useThree } from "@react-three/fiber";
import { useCallback, useEffect, useState } from "react";
import { Fog } from "three";
import { markHeroSceneReady, resetHeroSceneReady } from "@/lib/three/heroState";
import { PALETTE } from "@/lib/three/materials";
import type { QualitySettings } from "@/lib/three/performance";
import { HeroAtmosphere } from "./HeroAtmosphere";
import { HeroCamera } from "./HeroCamera";
import { HeroEagle } from "./HeroEagle";
import { HeroParticles } from "./HeroParticles";

interface HeroSceneProps {
  quality: QualitySettings;
  animate: boolean;
  /** The hero is on screen and motion is allowed: the eagle footage may play. */
  playing: boolean;
}

/**
 * Composition root of the hero world: the eagle, the air it flies through
 * (dust, light shafts, fog) and the camera that follows it. Owns the "ready"
 * handshake: once the eagle's first frame is on the GPU, shaders are
 * compiled asynchronously (so the first visible frame doesn't hitch), then
 * the Arrival timeline is told it can play the Stage 01 reveal.
 */
export function HeroScene({ quality, animate, playing }: HeroSceneProps) {
  const get = useThree((state) => state.get);
  const [eagleReady, setEagleReady] = useState(false);
  const handleEagleReady = useCallback(() => setEagleReady(true), []);

  useEffect(() => {
    const { scene } = get();
    scene.fog = new Fog(PALETTE.bg, 9, 22);
    return () => {
      scene.fog = null;
    };
  }, [get]);

  useEffect(() => {
    if (!eagleReady) return;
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
  }, [eagleReady, get]);

  return (
    <>
      <HeroCamera animate={animate} />
      {quality.shafts && <HeroAtmosphere />}
      <HeroParticles count={quality.particles} animate={animate} />
      <HeroEagle quality={quality} animate={animate} playing={playing} onReady={handleEagleReady} />
    </>
  );
}
