"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { PerspectiveCamera, Vector3 } from "three";
import { heroFocus, heroPointer, heroState } from "@/lib/three/heroState";

const target = new Vector3();
const desired = new Vector3();

/**
 * Camera rig. Sits on a sphere around the eagle's flight path described by
 * heroState: radius / azimuth / elevation / fov, animated by the scroll
 * timeline, and aims at the eagle — following a share of its drift, so the
 * bird is tracked like a long lens would (heroFocus, written by HeroEagle).
 * Composition (eagle left/right/up) uses the camera's view offset
 * (`shiftX/shiftY`), which slides the frame without changing perspective.
 *
 * Layered on top, and always damped so nothing snaps:
 * - Stage 01 dolly: starts further away and settles in as the scene reveals.
 * - Pointer parallax (fine pointers only, a few degrees).
 * - Idle sway on touch devices instead of pointer response.
 * - Portrait screens pull back so the eagle's wingspan fits the narrow frame.
 */
export function HeroCamera({ animate }: { animate: boolean }) {
  const live = useRef({ ready: false, px: 0, py: 0, reveal: 0, time: 0, shiftX: NaN, shiftY: NaN, fov: NaN, w: 0, h: 0 });

  // Pointer input: only for hover-capable fine pointers; passive; ignored when not animating.
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!fine.matches || !animate) return;
    const onMove = (event: PointerEvent) => {
      heroPointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      heroPointer.y = -((event.clientY / window.innerHeight) * 2 - 1);
      heroPointer.active = true;
    };
    const onLeave = () => {
      heroPointer.active = false;
      heroPointer.x = 0;
      heroPointer.y = 0;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      onLeave();
    };
  }, [animate]);

  useFrame((state, rawDelta) => {
    const camera = state.camera as PerspectiveCamera;
    const size = state.size;
    const delta = Math.min(rawDelta, 1 / 20);
    const s = heroState;
    const l = live.current;
    const k = (lambda: number) => 1 - Math.exp(-lambda * delta);
    l.time += animate ? delta : 0;

    l.reveal = animate ? l.reveal + (s.reveal - l.reveal) * k(1.6) : s.reveal;
    l.px += ((heroPointer.active ? heroPointer.x : 0) - l.px) * k(2.5);
    l.py += ((heroPointer.active ? heroPointer.y : 0) - l.py) * k(2.5);

    const aspect = size.width / Math.max(1, size.height);
    const portrait = aspect < 1 ? 1 + (1 - aspect) * 0.9 : 1;
    const sway = animate && !heroPointer.active ? Math.sin(l.time * 0.25) * 0.05 : 0;

    const radius = (s.radius + (1 - l.reveal) * 3.2) * portrait;
    const azimuth = s.azimuth + l.px * 0.1 + sway;
    const elevation = s.elevation + l.py * 0.06;

    desired.set(
      radius * Math.cos(elevation) * Math.sin(azimuth),
      radius * Math.sin(elevation),
      radius * Math.cos(elevation) * Math.cos(azimuth),
    );
    // Follow part of the eagle's drift (not its final fly-past, which should leave frame).
    const follow = 0.45 * (1 - Math.min(1, Math.max(0, (heroFocus.z - 0.5) / 2.5)));
    target.set(heroFocus.x * follow, heroFocus.y * follow, 0);

    if (!l.ready || !animate) {
      camera.position.copy(desired);
      l.ready = true;
    } else {
      camera.position.lerp(desired, k(3.2));
    }
    camera.lookAt(target);

    // Projection changes only when something actually changed.
    const fov = animate && !Number.isNaN(l.fov) ? l.fov + (s.fov - l.fov) * k(3) : s.fov;
    const shiftX = animate && !Number.isNaN(l.shiftX) ? l.shiftX + (s.shiftX - l.shiftX) * k(3) : s.shiftX;
    const shiftY = animate && !Number.isNaN(l.shiftY) ? l.shiftY + (s.shiftY - l.shiftY) * k(3) : s.shiftY;
    const changed =
      Math.abs(fov - l.fov) > 1e-4 ||
      Math.abs(shiftX - l.shiftX) > 1e-5 ||
      Math.abs(shiftY - l.shiftY) > 1e-5 ||
      l.w !== size.width ||
      l.h !== size.height ||
      Number.isNaN(l.fov);
    if (changed) {
      l.fov = fov;
      l.shiftX = shiftX;
      l.shiftY = shiftY;
      l.w = size.width;
      l.h = size.height;
      camera.fov = fov;
      camera.setViewOffset(size.width, size.height, -shiftX * size.width, shiftY * size.height, size.width, size.height);
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
