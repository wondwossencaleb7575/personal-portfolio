"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import type { Group, Mesh, MeshBasicMaterial } from "three";
import { PlaneGeometry } from "three";
import { heroState } from "@/lib/three/heroState";
import { createShaftMaterial, createShaftTexture } from "@/lib/three/materials";

const SHAFTS = [
  { position: [1.6, 2.4, -3.2] as const, rotation: 0.38, width: 2.6, strength: 1 },
  { position: [-1.4, 2.8, -4.2] as const, rotation: -0.22, width: 1.8, strength: 0.6 },
];

/**
 * Volumetric atmosphere, faked: two soft additive light beams behind the
 * object, falling from above in the rim light's direction. Two quads and
 * one texture instead of ray-marched volumes. Enabled on high/medium tiers.
 */
export function HeroAtmosphere() {
  const group = useRef<Group>(null);
  const resources = useMemo(() => {
    const texture = createShaftTexture();
    return {
      texture,
      geometry: new PlaneGeometry(1, 9),
      materials: SHAFTS.map(() => createShaftMaterial(texture)),
    };
  }, []);

  useEffect(
    () => () => {
      resources.texture.dispose();
      resources.geometry.dispose();
      resources.materials.forEach((m) => m.dispose());
    },
    [resources],
  );

  useFrame(() => {
    group.current?.children.forEach((child, i) => {
      const material = (child as Mesh).material as MeshBasicMaterial;
      material.opacity = heroState.reveal * heroState.rim * 0.075 * SHAFTS[i].strength;
    });
  });

  return (
    <group ref={group}>
      {SHAFTS.map((shaft, i) => (
        <mesh
          key={i}
          geometry={resources.geometry}
          material={resources.materials[i]}
          position={[shaft.position[0], shaft.position[1], shaft.position[2]]}
          rotation={[0, 0, shaft.rotation]}
          scale={[shaft.width, 1, 1]}
        />
      ))}
    </group>
  );
}
