/**
 * Procedural geometry for the hero environment.
 * Callers own the returned geometries and must dispose them.
 */
import { BufferGeometry, Float32BufferAttribute } from "three";

/** Deterministic PRNG (mulberry32) so the environment is identical on every load. */
export function seededRandom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The dust volume. Particles stream through it along +Z and wrap from `near` back to `far`. */
export const DUST_VOLUME = { width: 18, height: 10, far: -14, near: 3.5 } as const;

/**
 * Dust: points spread through a deep box around the eagle's flight path.
 * HeroParticles moves them toward the camera, so the field reads as air
 * the eagle (and the camera with it) is flying through.
 */
export function createParticleGeometry(count: number, seed = 7): BufferGeometry {
  const random = seededRandom(seed);
  const { width, height, far, near } = DUST_VOLUME;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    // Keep a soft clearing around the flight path so dust never sits on the eagle.
    let x = (random() - 0.5) * width;
    const y = (random() - 0.5) * height;
    if (Math.abs(x) < 1.6 && Math.abs(y) < 1.2) x += Math.sign(x || 1) * 1.6;
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = far + random() * (near - far);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  return geometry;
}
