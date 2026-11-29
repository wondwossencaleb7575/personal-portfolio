"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import type { Group } from "three";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { scrollState } from "@/lib/scroll/scrollState";

/*
 * PHASE 1 PLACEHOLDER SCENE.
 * Proves the integration: lazy loading, render-loop control, scroll input,
 * reduced motion, offscreen pausing, context-loss fallback and disposal.
 * Phase 2 replaces <PlaceholderObject> with the real hero environment.
 */

const ACCENT = "#1677ff";
const ACCENT_SOFT = "#75b5ff";
const SURFACE = "#0b1424";

function PlaceholderObject({ animate }: { animate: boolean }) {
  const group = useRef<Group>(null);

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    if (animate) {
      g.rotation.y += delta * 0.12;
      g.rotation.x += delta * 0.04;
    }
    // Scroll tilts the object — the hook Phase 2 builds the camera path on.
    const target = scrollState.progress * Math.PI * 1.5;
    g.rotation.z += (target - g.rotation.z) * Math.min(1, delta * 3);
  });

  return (
    <group ref={group} rotation={[0.35, 0.6, 0]}>
      <mesh>
        <icosahedronGeometry args={[1.25, 0]} />
        <meshStandardMaterial color={SURFACE} metalness={0.6} roughness={0.35} flatShading />
      </mesh>
      <mesh scale={1.32}>
        <icosahedronGeometry args={[1.25, 1]} />
        <meshBasicMaterial color={ACCENT} wireframe transparent opacity={0.28} />
      </mesh>
    </group>
  );
}

/** Sits right of the headline on wide screens, above it on narrow ones. */
function Placement({ animate }: { animate: boolean }) {
  const wide = useThree((state) => state.viewport.width > 5.5);
  return (
    <group position={wide ? [1.7, 0.15, 0] : [0.2, 1.1, 0]} scale={wide ? 1 : 0.8}>
      <PlaceholderObject animate={animate} />
    </group>
  );
}

interface SceneCanvasProps {
  onContextLost: () => void;
}

export default function SceneCanvas({ onContextLost }: SceneCanvasProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(true);
  const reduced = useReducedMotion();

  // Stop rendering entirely while the hero is offscreen.
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const animate = onScreen && !reduced;

  return (
    <div ref={wrapperRef} className="pointer-events-none absolute inset-0 animate-[fade-in_1.6s_ease-out_both]">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 6.5], fov: 38 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        // "demand" renders once and on changes only: no idle GPU work.
        frameloop={animate ? "always" : "demand"}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", onContextLost, { once: true });
        }}
      >
        <ambientLight intensity={0.25} />
        <directionalLight position={[4, 3, 5]} intensity={2.2} color={ACCENT_SOFT} />
        <pointLight position={[-4, -2, -3]} intensity={18} color={ACCENT} />
        <Placement animate={animate} />
      </Canvas>
    </div>
  );
}
