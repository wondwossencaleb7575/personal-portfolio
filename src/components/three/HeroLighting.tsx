"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import type { DirectionalLight, PointLight, SpotLight } from "three";
import { heroPointer, heroState } from "@/lib/three/heroState";
import { createStudioEnvironment, PALETTE } from "@/lib/three/materials";

/**
 * Lighting design
 * - Studio environment map (baked once): gives metal and glass their
 *   reflections; its strength fades up with the Stage 01 reveal.
 * - Key: cool white from top-left — defines the silhouette; it sweeps
 *   slightly with a fine pointer so highlights travel across the facets.
 * - Rim: electric blue from behind-right — separates the object from black.
 * - Core: a blue point light at the centre — when the iris opens, the blades
 *   are lit from inside (the "lighting evolves" beat).
 * No shadows: the object floats in space, and shadow maps would double the cost.
 */
export function HeroLighting({ onEnvironmentReady }: { onEnvironmentReady: () => void }) {
  const get = useThree((state) => state.get);
  const key = useRef<DirectionalLight>(null);
  const rim = useRef<SpotLight>(null);
  const core = useRef<PointLight>(null);
  const reveal = useRef(0);
  const sweep = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const { gl, scene } = get();
    const target = createStudioEnvironment(gl);
    scene.environment = target.texture;
    scene.environmentIntensity = 0;
    onEnvironmentReady();
    return () => {
      scene.environment = null;
      target.dispose();
    };
  }, [get, onEnvironmentReady]);

  useFrame(({ scene }, delta) => {
    const s = heroState;
    reveal.current += (s.reveal - reveal.current) * (1 - Math.exp(-3 * Math.min(delta, 0.05)));
    const r = reveal.current;
    // Stagger: environment and rim arrive before the key, like a stage lighting cue.
    const early = Math.min(1, r * 1.6);
    const late = Math.max(0, (r - 0.35) / 0.65);
    scene.environmentIntensity = early * (0.55 + 0.45 * s.key);
    if (rim.current) rim.current.intensity = early * s.rim * 60;
    if (key.current) {
      key.current.intensity = late * s.key * 2.2;
      // The key light sweeps a little with the pointer, so highlights slide
      // across the facets — a lighting response, not a camera move.
      const k = 1 - Math.exp(-2 * Math.min(delta, 0.05));
      sweep.current.x += ((heroPointer.active ? heroPointer.x : 0) - sweep.current.x) * k;
      sweep.current.y += ((heroPointer.active ? heroPointer.y : 0) - sweep.current.y) * k;
      key.current.position.set(-4 + sweep.current.x * 2.5, 5 + sweep.current.y * 1.5, 4);
    }
    if (core.current) core.current.intensity = r * (2 + s.glow * 14) * (0.4 + s.open);
  });

  return (
    <>
      <ambientLight intensity={0.05} color={PALETTE.surface} />
      <directionalLight ref={key} position={[-4, 5, 4]} intensity={0} color="#eef4ff" />
      <spotLight
        ref={rim}
        position={[4.5, 1.5, -5]}
        angle={0.55}
        penumbra={0.9}
        distance={20}
        intensity={0}
        color={PALETTE.accent}
      />
      <pointLight ref={core} position={[0, 0, 0]} distance={4.5} decay={2} intensity={0} color={PALETTE.accentSoft} />
    </>
  );
}
