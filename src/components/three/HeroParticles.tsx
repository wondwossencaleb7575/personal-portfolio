"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import type { Points, PointsMaterial } from "three";
import { createParticleGeometry } from "@/lib/three/geometry";
import { heroState } from "@/lib/three/heroState";
import { createDotTexture, createParticleMaterial } from "@/lib/three/materials";
import { scrollState } from "@/lib/scroll/scrollState";

/**
 * Restrained dust: a few hundred soft points (count set by quality tier)
 * in one draw call. They drift slowly, shift with scroll for parallax, and
 * fade into the fog with distance. No custom shader needed.
 */
export function HeroParticles({ count, animate }: { count: number; animate: boolean }) {
  const points = useRef<Points>(null);
  const resources = useMemo(() => {
    const texture = createDotTexture();
    return { geometry: createParticleGeometry(count), texture, material: createParticleMaterial(texture, 0.045) };
  }, [count]);

  useEffect(
    () => () => {
      resources.geometry.dispose();
      resources.texture.dispose();
      resources.material.dispose();
    },
    [resources],
  );

  useFrame((_, delta) => {
    const p = points.current;
    if (!p) return;
    if (animate) p.rotation.y += Math.min(delta, 0.05) * 0.012;
    p.position.y = scrollState.progress * 6;
    (p.material as PointsMaterial).opacity = 0.5 * heroState.dust * Math.min(1, heroState.reveal * 1.4);
  });

  return <points ref={points} geometry={resources.geometry} material={resources.material} frustumCulled={false} />;
}
