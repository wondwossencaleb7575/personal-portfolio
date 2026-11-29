/**
 * Materials, procedural textures and the studio environment for the hero.
 * Palette values mirror src/styles/tokens.css (WebGL can't read CSS vars
 * cheaply at material-build time, so they are restated here once).
 *
 * Callers own everything returned here and must dispose it.
 */
import {
  AdditiveBlending,
  BackSide,
  BoxGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  PlaneGeometry,
  PMREMGenerator,
  PointsMaterial,
  Scene,
  SpriteMaterial,
  SRGBColorSpace,
  type Texture,
  type WebGLRenderer,
  type WebGLRenderTarget,
} from "three";
import type { QualitySettings } from "./performance";

export const PALETTE = {
  bg: "#050608",
  surface: "#0b1424",
  accent: "#1677ff",
  accentSoft: "#75b5ff",
  text: "#e9eef7",
} as const;

// ---------------------------------------------------------------- materials

/**
 * The core. On capable tiers: physically-based refractive glass tinted by
 * blue attenuation (light passing through gains colour with depth).
 * On the low tier: a translucent clear-coated stand-in with no extra pass.
 */
export function createGlassMaterial(quality: QualitySettings): MeshPhysicalMaterial {
  if (quality.transmission) {
    return new MeshPhysicalMaterial({
      color: new Color("#ffffff"),
      metalness: 0,
      roughness: 0.08,
      transmission: 1,
      thickness: 1,
      ior: 1.5,
      attenuationColor: new Color("#3d8dff"),
      attenuationDistance: 2.2,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      iridescence: 0.4,
      iridescenceIOR: 1.3,
      specularIntensity: 1,
      flatShading: true,
    });
  }
  return new MeshPhysicalMaterial({
    color: new Color("#8fb8f0"),
    metalness: 0.1,
    roughness: 0.12,
    transparent: true,
    opacity: 0.62,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    flatShading: true,
  });
}

/** Gunmetal for blades and rings: fully metallic, so its look comes from the environment. */
export function createMetalMaterial(tint = "#9aa6b8", roughness = 0.3): MeshPhysicalMaterial {
  return new MeshPhysicalMaterial({
    color: new Color(tint),
    metalness: 1,
    roughness,
    clearcoat: 0.6,
    clearcoatRoughness: 0.18,
    side: DoubleSide,
  });
}

/** Unlit accent (blade edges, ring nodes). The only "glowing" surfaces besides the seed. */
export function createAccentMaterial(color: string = PALETTE.accentSoft, opacity = 1): MeshBasicMaterial {
  return new MeshBasicMaterial({ color: new Color(color), transparent: opacity < 1, opacity, toneMapped: false });
}

export function createLatticeMaterial(): LineBasicMaterial {
  return new LineBasicMaterial({
    color: new Color(PALETTE.accentSoft),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: AdditiveBlending,
  });
}

export function createParticleMaterial(texture: Texture, size: number): PointsMaterial {
  return new PointsMaterial({
    map: texture,
    color: new Color("#a9cdff"),
    size,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    blending: AdditiveBlending,
    fog: true,
  });
}

export function createGlowMaterial(texture: Texture): SpriteMaterial {
  return new SpriteMaterial({
    map: texture,
    color: new Color(PALETTE.accent),
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
    blending: AdditiveBlending,
    toneMapped: false,
  });
}

export function createShaftMaterial(texture: Texture): MeshBasicMaterial {
  return new MeshBasicMaterial({
    map: texture,
    color: new Color(PALETTE.accent),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: DoubleSide,
    blending: AdditiveBlending,
    toneMapped: false,
    fog: false,
  });
}

// ----------------------------------------------------- procedural textures

function canvasTexture(size: number, paint: (ctx: CanvasRenderingContext2D, size: number) => void, height = size) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) paint(ctx, size);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** Soft round dot for particles. */
export function createDotTexture(): CanvasTexture {
  return canvasTexture(64, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,255,255,0.45)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });
}

/** Wide falloff halo for the inner light — a bloom substitute with no post-processing. */
export function createGlowTexture(): CanvasTexture {
  return canvasTexture(128, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, "rgba(255,255,255,0.9)");
    g.addColorStop(0.12, "rgba(255,255,255,0.45)");
    g.addColorStop(0.4, "rgba(255,255,255,0.1)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });
}

/** A tall soft beam (bright top, fading down and to the sides) for fake volumetric light. */
export function createShaftTexture(): CanvasTexture {
  return canvasTexture(
    64,
    (ctx, s) => {
      const h = s * 4;
      const vertical = ctx.createLinearGradient(0, 0, 0, h);
      vertical.addColorStop(0, "rgba(255,255,255,0.9)");
      vertical.addColorStop(0.6, "rgba(255,255,255,0.25)");
      vertical.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = vertical;
      ctx.fillRect(0, 0, s, h);
      ctx.globalCompositeOperation = "destination-in";
      const horizontal = ctx.createLinearGradient(0, 0, s, 0);
      horizontal.addColorStop(0, "rgba(0,0,0,0)");
      horizontal.addColorStop(0.5, "rgba(0,0,0,1)");
      horizontal.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = horizontal;
      ctx.fillRect(0, 0, s, h);
    },
    256,
  );
}

// ------------------------------------------------------------- environment

/**
 * A custom "virtual photo studio" baked once into a prefiltered (PMREM)
 * environment map: a near-black room with a cool white key strip, two
 * electric-blue rim panels and a navy floor bounce. Metals and glass take
 * their reflections from it, so highlights are art-directed rather than
 * random. Costs one bake at startup, nothing per frame.
 * Returns the render target: use `.texture`, and `.dispose()` it on unmount.
 */
export function createStudioEnvironment(renderer: WebGLRenderer): WebGLRenderTarget {
  const studio = new Scene();
  const disposables: { dispose: () => void }[] = [];

  const room = new BoxGeometry(20, 20, 20);
  const roomMaterial = new MeshBasicMaterial({ color: new Color("#030407"), side: BackSide });
  studio.add(new Mesh(room, roomMaterial));
  disposables.push(room, roomMaterial);

  const panel = (w: number, h: number, color: Color, x: number, y: number, z: number, lookAtY = 0) => {
    const geometry = new PlaneGeometry(w, h);
    const material = new MeshBasicMaterial({ color, side: DoubleSide, toneMapped: false });
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.lookAt(0, lookAtY, 0);
    studio.add(mesh);
    disposables.push(geometry, material);
  };

  // Colours above 1.0 are HDR: they become crisp specular highlights.
  panel(10, 2, new Color(6, 6.3, 7), -3, 7, 3); // key strip, top-left
  panel(2, 9, new Color(0.5, 2, 8), 8, 0.5, -3); // blue rim, right-back
  panel(1.5, 7, new Color(0.3, 1.3, 5), -8, -0.5, -4); // blue rim, left-back
  panel(5, 2.5, new Color(2.2, 2.3, 2.6), 5, 3, 7); // front fill
  panel(3, 3, new Color(1.2, 1.25, 1.4), -6, 1, 6); // left front kicker
  panel(14, 14, new Color("#0b1424").multiplyScalar(0.6), 0, -8, 0, 10); // floor bounce

  const pmrem = new PMREMGenerator(renderer);
  const target = pmrem.fromScene(studio, 0.035);
  pmrem.dispose();
  disposables.forEach((d) => d.dispose());
  return target;
}
