"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import { type Group, type Mesh, PlaneGeometry, type Sprite, type Texture, TextureLoader, VideoTexture } from "three";
import { createEagleMaterial, type EagleUniforms, createEagleVideo, EAGLE, pickEagleSource, prepareEagleTexture, releaseEagleVideo } from "@/lib/three/eagle";
import { heroFocus, heroPointer, heroState } from "@/lib/three/heroState";
import { createGlowMaterial, createGlowTexture } from "@/lib/three/materials";
import type { QualitySettings } from "@/lib/three/performance";

interface HeroEagleProps {
  quality: QualitySettings;
  /** False under reduced motion: a still frame instead of the footage, and no drift. */
  animate: boolean;
  /** False while the hero is off screen or the tab is hidden: the footage pauses. */
  playing: boolean;
  /** Called once the first frame (footage or still) is on the GPU. */
  onReady: () => void;
}

declare global {
  interface Window {
    /** Exposed only with `?debug3d` in the URL, for QA: which source the eagle is showing. */
    __heroEagle?: { source: "video" | "still"; video: HTMLVideoElement | null };
  }
}

/** If the footage hasn't produced a frame by then, show the still rather than hold the reveal. */
const VIDEO_TIMEOUT_MS = 6000;

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * The eagle: Caleb's real flight footage on a camera-facing plane, lit by
 * its own shader (lib/three/eagle.ts) and flown by heroState.
 *
 * Its wing beats are the bird's own. Everything around them is layered,
 * damped and subtle:
 * - Stage 01: the rim light finds the silhouette in the dark, then the
 *   plumage fades up as the bird glides in from depth;
 * - a slow, irregular drift, with the bank following the sideways motion
 *   (a bird leans into its turns);
 * - a fine pointer leans it a few degrees and swings the rim light;
 * - `approach` carries it toward the camera and finally up past the viewer.
 * The plane always faces the camera, so it is never seen edge-on.
 */
export function HeroEagle({ quality, animate, playing, onReady }: HeroEagleProps) {
  const group = useRef<Group>(null);
  const halo = useRef<Sprite>(null);
  const bird = useRef<Mesh>(null);
  /** The playing footage, for the frame loop (the state copy drives play/pause). */
  const footage = useRef<HTMLVideoElement | null>(null);
  const invalidate = useThree((state) => state.invalidate);
  const [video, setVideo] = useState<HTMLVideoElement | null>(null);

  const resources = useMemo(() => {
    const aspect = EAGLE.still.width / EAGLE.still.height; // every encoding shares this frame shape
    const glowTexture = createGlowTexture();
    return {
      geometry: new PlaneGeometry(EAGLE.worldHeight * aspect, EAGLE.worldHeight),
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

  // ---- Source: the flight footage, or the still frame.
  useEffect(() => {
    const u = resources.material.uniforms;
    let cancelled = false;
    let announced = false;
    let texture: Texture | null = null;
    let element: HTMLVideoElement | null = null;
    let timer = 0;

    const ready = () => {
      if (announced || cancelled) return;
      announced = true;
      invalidate();
      onReady();
    };
    const debug = new URLSearchParams(window.location.search).has("debug3d");
    const show = (next: Texture, stacked: boolean, width: number, height: number) => {
      if (debug) window.__heroEagle = { source: stacked ? "video" : "still", video: stacked ? element : null };
      texture?.dispose();
      texture = prepareEagleTexture(next);
      u.uMap.value = texture;
      u.uStacked.value = stacked ? 1 : 0;
      u.uTexel.value.set(1 / width, 1 / height);
      invalidate();
    };
    const loadStill = () => {
      window.clearTimeout(timer);
      if (element) {
        releaseEagleVideo(element);
        element = null;
        footage.current = null;
        setVideo(null);
      }
      new TextureLoader().load(
        EAGLE.still.src,
        (still) => {
          if (cancelled) return still.dispose();
          show(still, false, EAGLE.still.width, EAGLE.still.height);
          ready();
        },
        undefined,
        ready, // even a missing still must never block the reveal
      );
    };

    const src = animate ? pickEagleSource(document.createElement("video"), quality.eagle) : null;
    if (!src) {
      loadStill();
    } else {
      const v = createEagleVideo(src);
      element = v;
      const { width, height } = EAGLE.video[quality.eagle].frame;
      timer = window.setTimeout(loadStill, VIDEO_TIMEOUT_MS);
      v.addEventListener("error", loadStill, { once: true });
      v.addEventListener(
        "loadeddata",
        () => {
          if (cancelled || element !== v) return;
          window.clearTimeout(timer);
          show(new VideoTexture(v), true, width, height);
          footage.current = v;
          setVideo(v);
          // Autoplay can be refused (e.g. iOS Low Power Mode): fall back to the still.
          v.play().then(ready, loadStill);
        },
        { once: true },
      );
    }

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (element) releaseEagleVideo(element);
      footage.current = null;
      texture?.dispose();
      u.uMap.value = null;
    };
  }, [animate, quality.eagle, resources, invalidate, onReady]);

  // ---- Pause the footage whenever nobody can see it.
  useEffect(() => {
    if (!video) return;
    const sync = () => {
      if (playing && !document.hidden) video.play().catch(() => undefined);
      else video.pause();
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [video, playing]);

  const live = useRef({ time: 0, reveal: 0, approach: 0, lean: 0, rate: 1 });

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

    // Fades before it gets huge: the footage can't hold detail that close.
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
      halo.current.scale.setScalar(5.8 + s.glow * 1.6);
    }

    // Wing-beat speed: the footage's own playback rate (calmer while gliding, quicker in pursuit).
    const playingFootage = footage.current;
    if (playingFootage && Math.abs(s.beat - l.rate) > 0.03) {
      l.rate = s.beat;
      playingFootage.playbackRate = Math.min(1.6, Math.max(0.5, s.beat));
    }
  });

  return (
    <group ref={group} visible={false}>
      {/* Backlight halo, just behind the bird (the plane faces the camera, so local -Z is "behind"). */}
      <sprite ref={halo} material={resources.glowMaterial} position={[0.1, 0.25, -0.9]} scale={6} />
      <mesh ref={bird} geometry={resources.geometry} material={resources.material} />
    </group>
  );
}
