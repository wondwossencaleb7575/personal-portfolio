"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import type { BufferAttribute, Points, PointsMaterial } from "three";
import { createParticleGeometry, DUST_VOLUME } from "@/lib/three/geometry";
import { heroState } from "@/lib/three/heroState";
import { createDotTexture, createParticleMaterial } from "@/lib/three/materials";
import { scrollState } from "@/lib/scroll/scrollState";

/** World units per second at `travel = 1`. */
const STREAM_SPEED = 2.4;

/**
 * Restrained dust (count set by quality tier) in one draw call. It streams
 * slowly toward the camera — the air the eagle is flying through — at a
 * speed set by `heroState.travel`, wrapping back into the fog at the far
 * end, and shifts with scroll for parallax. Still under reduced motion.
 */
export function HeroParticles({ count, animate }: { count: number; animate: boolean }) {
  const points = useRef<Points>(null);
  const resources = useMemo(() => {
    const texture = createDotTexture();
    return { geometry: createParticleGeometry(count), texture, material: createParticleMaterial(texture, 0.04) };
  }, [count]);

  useEffect(
    () => () => {
      resources.geometry.dispose();
      resources.texture.dispose();
      resources.material.dispose();
    },
    [resources],
  );

  useFrame((_, rawDelta) => {
    const p = points.current;
    if (!p) return;
    if (animate && heroState.travel > 0) {
      const step = Math.min(rawDelta, 0.05) * heroState.travel * STREAM_SPEED;
      const attribute = p.geometry.getAttribute("position") as BufferAttribute;
      const array = attribute.array as Float32Array;
      const depth = DUST_VOLUME.near - DUST_VOLUME.far;
      for (let i = 2; i < array.length; i += 3) {
        array[i] += step;
        if (array[i] > DUST_VOLUME.near) array[i] -= depth;
      }
      attribute.needsUpdate = true;
    }
    p.position.y = scrollState.progress * 6;
    (p.material as PointsMaterial).opacity = 0.45 * heroState.dust * Math.min(1, heroState.reveal * 1.4);
  });

  return <points ref={points} geometry={resources.geometry} material={resources.material} frustumCulled={false} />;
}
