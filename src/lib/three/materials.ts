/**
 * Materials and procedural textures for the hero environment (dust, light
 * shafts, the backlight halo). The eagle's own shader is in ./eagle.ts.
 * Palette values mirror src/styles/tokens.css (WebGL can't read CSS vars
 * cheaply at material-build time, so they are restated here once).
 *
 * Callers own everything returned here and must dispose it.
 */
import {
  AdditiveBlending,
  CanvasTexture,
  Color,
  DoubleSide,
  MeshBasicMaterial,
  PointsMaterial,
  SpriteMaterial,
  SRGBColorSpace,
  type Texture,
} from "three";

export const PALETTE = {
  bg: "#050608",
  surface: "#0b1424",
  accent: "#1677ff",
  accentSoft: "#75b5ff",
  text: "#e9eef7",
} as const;

// ---------------------------------------------------------------- materials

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
