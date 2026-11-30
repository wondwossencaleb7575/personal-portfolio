"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { type Group, type Mesh, PlaneGeometry, type Sprite, type Texture, TextureLoader } from "three";
import { createEagleMaterial, EAGLE, type EagleUniforms, prepareEagleTexture } from "@/lib/three/eagle";
import { heroFocus, heroPointer, heroState } from "@/lib/three/heroState";
import { createGlowMaterial, createGlowTexture } from "@/lib/three/materials";
import type { QualitySettings } from "@/lib/three/performance";

declare global {
  interface Window {
    /** Exposed only with `?debug3d` in the URL, for QA: which picture the eagle is showing. */
    __heroEagle?: { source: "picture"; size: "large" | "standard"; src: string };
  }
}

interface HeroEagleProps {
  quality: QualitySettings;
  /** False under reduced motion: no drift, a composed still. */
  animate: boolean;
  /** Called once the picture is on the GPU (or failed to load — the reveal is never blocked). */
  onReady: () => void;
}

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * The eagle: Caleb's eagle picture on a camera-facing plane, lit by its own
 * shader (lib/three/eagle.ts) and flown by heroState.
 *
 * The picture is still; the motion is the scene's, layered and damped:
 * - Stage 01: the rim light finds the silhouette in the dark, then the
 *   plumage fades up as the bird glides in from depth;
 * - a slow, irregular drift, with the bank following the sideways motion
 *   (a bird leans into its turns);
 * - a fine pointer leans it a few degrees and swings the rim light;
 * - `approach` carries it toward the camera and finally up past the viewer.
 * The plane always faces the camera, so it is never seen edge-on.
 */
export function HeroEagle({ quality, animate, onReady }: HeroEagleProps) {
  const group = useRef<Group>(null);
  const halo = useRef<Sprite>(null);
  const bird = useRef<Mesh>(null);
  const invalidate = useThree((state) => state.invalidate);
  const anisotropy = useThree((state) => state.gl.capabilities.getMaxAnisotropy());

  const resources = useMemo(() => {
    const { width, height } = EAGLE.picture.large; // both sizes share this frame shape
    const glowTexture = createGlowTexture();
    return {
      geometry: new PlaneGeometry((EAGLE.worldHeight * width) / height, EAGLE.worldHeight),
      material: createEagleMaterial(),
      glowTexture,
      glowMaterial: createGlowMaterial(glowTexture),
    };
  }, []);

  useEffect(
    () => () => {
      resources.geometry.dispose();
      resources.material.dispose();
      resources.glowTexture.dispose();
      resources.glowMaterial.dispose();
    },
    [resources],
  );

  // ---- The picture: large for laptop/desktop screens, standard for tablets and phones.
  useEffect(() => {
    const u = resources.material.uniforms;
    const picture = EAGLE.picture[quality.eagle];
    let cancelled = false;
    let texture: Texture | null = null;
    new TextureLoader().load(
      picture.src,
      (loaded) => {
        if (cancelled) return loaded.dispose();
        texture = prepareEagleTexture(loaded, Math.min(8, anisotropy));
        u.uMap.value = texture;
        u.uTexel.value.set(1 / picture.width, 1 / picture.height);
        if (new URLSearchParams(window.location.search).has("debug3d")) {
          window.__heroEagle = { source: "picture", size: quality.eagle, src: picture.src };
        }
        invalidate();
        onReady();
      },
      undefined,
      () => !cancelled && onReady(), // even a missing picture must never block the reveal
    );
    return () => {
      cancelled = true;
      texture?.dispose();
      u.uMap.value = null;
    };
  }, [quality.eagle, resources, anisotropy, invalidate, onReady]);

  const live = useRef({ time: 0, reveal: 0, approach: 0, lean: 0 });

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 1 / 20); // never jump after a stalled tab
    const k = (lambda: number) => 1 - Math.exp(-lambda * delta);
    const s = heroState;
    const l = live.current;
    if (animate) l.time += delta;
    const t = l.time;

    l.reveal = animate ? l.reveal + (s.reveal - l.reveal) * k(3) : s.reveal;
    l.approach = animate ? l.approach + (s.approach - l.approach) * k(4) : s.approach;
    const reveal = l.reveal;
    const eased = 1 - Math.pow(1 - reveal, 3);
    const approach = l.approach;

    // Slow, irregular drift (two incommensurate sines); the bank follows the sideways velocity.
    const driftX = animate ? Math.sin(t * 0.23) * 0.16 + Math.sin(t * 0.097 + 1.3) * 0.1 : 0;
    const driftY = animate ? Math.sin(t * 0.31 + 0.6) * 0.07 : 0;
    const velocityX = animate ? Math.cos(t * 0.23) * 0.037 + Math.cos(t * 0.097 + 1.3) * 0.0097 : 0;
    l.lean += ((heroPointer.active && animate ? heroPointer.x : 0) - l.lean) * k(1.8);
    const bank = s.bank - velocityX * 2.6 - l.lean * 0.07;

    const g = group.current;
    if (g) {
      g.visible = reveal > 0.002;
      g.position.set(
        driftX + l.lean * 0.12,
        driftY + approach * approach * 2.4, // the final climb carries it up over the viewer
        -(1 - eased) * 2.4 + approach * 6.6, // glides in from depth, then flies toward the camera
      );
      g.quaternion.copy(state.camera.quaternion);
      g.rotateZ(bank);
      g.scale.setScalar(0.92 + eased * 0.08);
      heroFocus.x = g.position.x;
      heroFocus.y = g.position.y;
      heroFocus.z = g.position.z;
    }

    // Fades before it gets huge, so it never fills the screen as a flat image.
    const fade = 1 - smoothstep(0.62, 0.9, approach);
    const u = (bird.current?.material as { uniforms?: EagleUniforms } | undefined)?.uniforms;
    if (u) {
      u.uReveal.value = reveal;
      u.uKey.value = s.key;
      u.uRim.value = s.rim;
      u.uFade.value = fade;
      // The rim light is fixed in the world (upper right, behind), so counter-rotate it by the bank.
      const angle = 0.98 - bank - l.lean * 0.45;
      u.uLightDir.value.set(Math.cos(angle), Math.sin(angle));
    }

    if (halo.current) {
      halo.current.material.opacity = Math.min(0.5, s.glow * eased * 0.3 * fade);
      halo.current.scale.setScalar(6.2 + s.glow * 1.6);
    }
  });

  return (
    <group ref={group} visible={false}>
      {/* Backlight halo, just behind the bird (the plane faces the camera, so local -Z is "behind"). */}
      <sprite ref={halo} material={resources.glowMaterial} position={[0.2, 0.1, -0.9]} scale={6} />
      <mesh ref={bird} geometry={resources.geometry} material={resources.material} />
    </group>
  );
}
