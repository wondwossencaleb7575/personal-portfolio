"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  BoxGeometry,
  Group,
  InstancedMesh,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  Object3D,
  OctahedronGeometry,
  Quaternion,
  Sprite,
  Vector3,
} from "three";
import {
  createBladeEdgeGeometry,
  createBladeGeometry,
  createCrystalGeometry,
  createLatticeGeometry,
  createRingGeometry,
} from "@/lib/three/geometry";
import { heroPointer, heroState } from "@/lib/three/heroState";
import {
  createAccentMaterial,
  createGlassMaterial,
  createGlowMaterial,
  createGlowTexture,
  createLatticeMaterial,
  createMetalMaterial,
  PALETTE,
} from "@/lib/three/materials";
import type { QualitySettings } from "@/lib/three/performance";
import { scrollState } from "@/lib/scroll/scrollState";

/**
 * "The Origin" — Caleb's signature object.
 *
 *   core     faceted refractive crystal (procedural) with a luminous seed inside
 *   iris     N swept metal blades (one instanced draw call) with emissive edge
 *            hairlines (a second instanced call); they fold around the core and
 *            fan open during the Transformation stage
 *   orbits   three broken metal rings on scattered planes that swing into
 *            alignment, each carrying two small accent nodes
 *   lattice  a geodesic cage that materialises when the iris opens
 *
 * All motion reads `heroState` (driven by GSAP) and is damped per frame.
 */

interface RingSpec {
  radius: number;
  tube: number;
  arc: number;
  speed: number;
  scattered: [number, number, number];
  aligned: [number, number, number];
  tint: string;
}

const RINGS: RingSpec[] = [
  { radius: 2.05, tube: 0.012, arc: Math.PI * 1.55, speed: 0.12, scattered: [1.2, 0.35, 0.2], aligned: [0.12, 0, 0], tint: "#3a4556" },
  { radius: 2.45, tube: 0.007, arc: Math.PI * 1.15, speed: -0.08, scattered: [-0.5, 0.9, -0.4], aligned: [0.12, 0, 0.3], tint: "#4a5668" },
  { radius: 1.78, tube: 0.022, arc: Math.PI * 0.6, speed: 0.18, scattered: [0.3, -1.1, 0.8], aligned: [0.12, 0, -0.25], tint: "#2b3442" },
];

// Scratch objects reused every frame (no per-frame allocation). There is a single hero.
const scratch = {
  dummy: new Object3D(),
  qTwist: new Quaternion(),
  qFold: new Quaternion(),
  qSpin: new Quaternion(),
  axisX: new Vector3(1, 0, 0),
  axisY: new Vector3(0, 1, 0),
  axisZ: new Vector3(0, 0, 1),
  projected: new Vector3(),
};

const damp = (current: number, target: number, lambda: number, delta: number) =>
  current + (target - current) * (1 - Math.exp(-lambda * delta));

interface HeroObjectProps {
  quality: QualitySettings;
  /** False under reduced motion: holds a composed still. */
  animate: boolean;
}

export function HeroObject({ quality, animate }: HeroObjectProps) {
  const root = useRef<Group>(null);
  const iris = useRef<Group>(null);
  const blades = useRef<InstancedMesh>(null);
  const edges = useRef<InstancedMesh>(null);
  const core = useRef<Mesh>(null);
  const seed = useRef<Mesh>(null);
  const glow = useRef<Sprite>(null);
  const lattice = useRef<LineSegments>(null);
  const ringGroups = useRef<(Group | null)[]>([]);
  const ringMeshes = useRef<(Mesh | null)[]>([]);

  const resources = useMemo(() => {
    const glowTexture = createGlowTexture();
    return {
      crystal: createCrystalGeometry(),
      seed: new OctahedronGeometry(0.17, 0),
      blade: createBladeGeometry(quality.tier === "low" ? 10 : 18),
      edge: createBladeEdgeGeometry(),
      rings: RINGS.map((r) => createRingGeometry(r.radius, r.tube, r.arc, Math.round(quality.ringSegments * (r.arc / (Math.PI * 2)) + 24))),
      node: new BoxGeometry(0.05, 0.05, 0.05),
      lattice: createLatticeGeometry(),
      glass: createGlassMaterial(quality),
      metal: createMetalMaterial(),
      ringMetals: RINGS.map((r) => createMetalMaterial(r.tint, 0.2)),
      accent: createAccentMaterial(PALETTE.accentSoft),
      seedMaterial: createAccentMaterial("#cfe4ff"),
      latticeMaterial: createLatticeMaterial(),
      glowTexture,
      glowMaterial: createGlowMaterial(glowTexture),
    };
  }, [quality]);

  // Geometries, materials and textures created here are ours to free.
  useEffect(
    () => () => {
      const { rings, ringMetals, ...rest } = resources;
      [...rings, ...ringMetals, ...Object.values(rest)].forEach((r) => r.dispose());
    },
    [resources],
  );

  const live = useRef({ open: -1, openTarget: 0, hover: 0, impulse: 0, time: 0, reveal: 0, leanX: 0, leanY: 0 });

  const layoutBlades = (open: number) => {
    const mesh = blades.current;
    const edgeMesh = edges.current;
    if (!mesh || !edgeMesh) return;
    const { dummy, qTwist, qFold, qSpin, axisX, axisY, axisZ } = scratch;
    const count = quality.blades;
    const radius = 0.42 + open * 0.5;
    const fold = (1 - open) * 1.25 - 0.1; // closed: petals lean forward into a crown around the core
    const twist = 0.9 - open * 0.45; // turbine pitch, flattening as the iris opens
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      qSpin.setFromAxisAngle(axisZ, angle);
      qFold.setFromAxisAngle(axisY, -fold);
      qTwist.setFromAxisAngle(axisX, twist);
      dummy.quaternion.copy(qSpin).multiply(qFold).multiply(qTwist);
      dummy.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
      dummy.scale.setScalar(0.92 + open * 0.14);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      edgeMesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    edgeMesh.instanceMatrix.needsUpdate = true;
  };

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 1 / 20); // never jump after a stalled tab
    const s = heroState;
    const l = live.current;
    l.time += animate ? delta : 0;
    const t = l.time;

    // Pointer proximity to the object's screen position → subtle response.
    let hoverTarget = 0;
    if (heroPointer.active && animate) {
      const p = scratch.projected.set(0, 0, 0).project(state.camera);
      const d = Math.hypot(heroPointer.x - p.x, heroPointer.y - p.y);
      hoverTarget = Math.max(0, Math.min(1, (0.55 - d) / 0.4));
    }
    l.hover = damp(l.hover, hoverTarget, 3, delta);

    // Touch alternative: scroll velocity gives the object a gentle spin impulse.
    l.impulse = damp(l.impulse, animate ? Math.max(-1, Math.min(1, scrollState.velocity / 3000)) : 0, 2, delta);

    l.reveal = animate ? damp(l.reveal, s.reveal, 4, delta) : s.reveal;
    const reveal = l.reveal;
    const eased = 1 - Math.pow(1 - reveal, 3);

    const g = root.current;
    if (g) {
      g.visible = reveal > 0.002;
      g.scale.setScalar(0.8 + eased * 0.2);
      // Lean: the object turns a few degrees toward a fine pointer (damped).
      const pointerOn = heroPointer.active && animate;
      l.leanX = damp(l.leanX, pointerOn ? heroPointer.x * 0.22 : 0, 2.2, delta);
      l.leanY = damp(l.leanY, pointerOn ? -heroPointer.y * 0.14 : 0, 2.2, delta);
      g.rotation.y = s.spin + t * 0.07 + l.impulse * 0.6 + l.leanX;
      g.rotation.x = s.tilt + Math.sin(t * 0.35) * 0.05 + l.leanY;
      g.position.y = Math.sin(t * 0.5) * 0.06;
    }

    // Iris: damped toward the scroll-driven opening (+ a hint on hover).
    const openTarget = s.open + l.hover * 0.12;
    const open = l.open < 0 || !animate ? openTarget : damp(l.open, openTarget, 5, delta);
    if (Math.abs(open - l.open) > 1e-4) {
      layoutBlades(open);
      l.open = open;
    }
    if (iris.current) iris.current.rotation.z = t * 0.05 + s.spin * 0.25;

    // Core + seed + halo.
    if (core.current) core.current.rotation.y = -t * 0.12;
    const pulse = 0.5 + 0.5 * Math.sin(t * 1.6);
    const glowLevel = (s.glow + l.hover * 0.25) * eased;
    if (seed.current) {
      seed.current.rotation.set(t * 0.6, t * 0.4, 0);
      seed.current.scale.setScalar(0.85 + glowLevel * 0.35 + pulse * 0.05);
    }
    if (glow.current) {
      glow.current.material.opacity = Math.min(0.85, glowLevel * (0.55 + pulse * 0.08));
      glow.current.scale.setScalar(2.4 + glowLevel * 1.4);
    }

    // Orbits: scattered → aligned, each spinning in its own plane.
    RINGS.forEach((spec, i) => {
      const group = ringGroups.current[i];
      const mesh = ringMeshes.current[i];
      if (group) {
        const a = s.align;
        group.rotation.set(
          spec.scattered[0] + (spec.aligned[0] - spec.scattered[0]) * a,
          spec.scattered[1] + (spec.aligned[1] - spec.scattered[1]) * a,
          spec.scattered[2] + (spec.aligned[2] - spec.scattered[2]) * a,
        );
      }
      if (mesh) mesh.rotation.z = t * spec.speed + i * 1.7;
    });

    if (lattice.current) {
      const lat = s.lattice * eased;
      lattice.current.visible = lat > 0.002;
      (lattice.current.material as LineBasicMaterial).opacity = lat * 0.32;
      lattice.current.scale.setScalar(0.82 + lat * 0.18);
      lattice.current.rotation.set(t * 0.03, -t * 0.05, 0);
    }
  });

  const r = resources;

  return (
    <group ref={root} visible={false}>
      {/* Core */}
      <mesh ref={core} geometry={r.crystal} material={r.glass} />
      <mesh ref={seed} geometry={r.seed} material={r.seedMaterial} />
      <sprite ref={glow} material={r.glowMaterial} scale={2.4} />

      {/* Iris */}
      <group ref={iris}>
        <instancedMesh ref={blades} args={[r.blade, r.metal, quality.blades]} frustumCulled={false} />
        <instancedMesh ref={edges} args={[r.edge, r.accent, quality.blades]} frustumCulled={false} />
      </group>

      {/* Orbits */}
      {RINGS.map((spec, i) => (
        <group
          key={i}
          ref={(el) => {
            ringGroups.current[i] = el;
          }}
        >
          <mesh
            ref={(el) => {
              ringMeshes.current[i] = el;
            }}
            geometry={r.rings[i]}
            material={r.ringMetals[i]}
          >
            <mesh geometry={r.node} material={r.accent} position={[spec.radius, 0, 0]} />
            <mesh
              geometry={r.node}
              material={r.accent}
              position={[Math.cos(spec.arc) * spec.radius, Math.sin(spec.arc) * spec.radius, 0]}
            />
          </mesh>
        </group>
      ))}

      {/* Lattice */}
      <lineSegments ref={lattice} geometry={r.lattice} material={r.latticeMaterial} visible={false} />
    </group>
  );
}
