/**
 * The hero eagle: assets and shader.
 *
 * Source: Caleb's eagle picture (rights confirmed by Caleb). It was
 * AI-upscaled 4× (Real-ESRGAN), the bird cut out of its background
 * (BiRefNet; the picture's own spark trail and backdrop are left out — the
 * scene provides the atmosphere) and saved as transparent WebP in two sizes.
 * Pipeline: scripts/eagle/build_picture_eagle.py.
 *
 * Honest by construction: this is a still image placed in a 3D environment.
 * Its motion comes from the scene — the reveal, drift and banking, the
 * camera, light and the fly-past — not from animated wings.
 */
import { Color, LinearFilter, LinearMipmapLinearFilter, NoColorSpace, ShaderMaterial, type Texture, Vector2 } from "three";
import { PALETTE } from "./materials";

export const EAGLE = {
  picture: {
    /** Laptop and desktop screens: sharp on Retina. */
    large: { src: "/hero/eagle/eagle-large.webp", width: 1871, height: 1492 },
    /** Tablets and phones. */
    standard: { src: "/hero/eagle/eagle-standard.webp", width: 1024, height: 817 },
  },
  /** World-space height of the eagle's frame (the bird fills about 88% of it). */
  worldHeight: 2.75,
} as const;

/** Raw values (the shader decodes sRGB itself), premultiplied on upload, mipmapped (it is minified on screen). */
export function prepareEagleTexture(texture: Texture, anisotropy: number) {
  texture.colorSpace = NoColorSpace;
  texture.premultiplyAlpha = true;
  texture.generateMipmaps = true;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
  return texture;
}

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uMap;   // premultiplied RGBA
  uniform vec2 uTexel;      // one texel, in UV
  uniform float uReveal;    // 0 → 1: rim first, then the plumage
  uniform float uKey;       // front light on the plumage
  uniform float uRim;       // electric-blue edge light
  uniform float uFade;      // overall visibility (fly-past)
  uniform vec2 uLightDir;   // where the rim light comes from, in image space
  uniform vec3 uRimColor;
  varying vec2 vUv;

  vec3 srgbToLinear(vec3 c) {
    return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
  }

  float matte(vec2 uv) { return texture2D(uMap, uv).a; }

  void main() {
    vec4 t = texture2D(uMap, vUv);
    float a = t.a;
    vec3 col = srgbToLinear(t.rgb / max(a, 1e-4));

    // The picture is already lit for a dark scene: only the key level is applied.
    col *= mix(0.5, 1.0, uKey);

    // Rim light from the matte's edge: lit only where the silhouette faces the light.
    vec2 d1 = uTexel * 2.0;
    vec2 d2 = uTexel * 7.0;
    vec2 g1 = vec2(matte(vUv + vec2(d1.x, 0.0)) - matte(vUv - vec2(d1.x, 0.0)), matte(vUv + vec2(0.0, d1.y)) - matte(vUv - vec2(0.0, d1.y)));
    vec2 g2 = vec2(matte(vUv + vec2(d2.x, 0.0)) - matte(vUv - vec2(d2.x, 0.0)), matte(vUv + vec2(0.0, d2.y)) - matte(vUv - vec2(0.0, d2.y)));
    vec2 n = -normalize(g2 + g1 * 2.0 + 1e-5);
    float facing = pow(clamp(dot(n, uLightDir), 0.0, 1.0), 1.6);
    float edge = clamp(length(g1) * 0.8, 0.0, 1.0) * 0.8 + clamp(length(g2) * 0.3, 0.0, 1.0) * 0.3;
    float rim = edge * facing * a;

    float form = smoothstep(0.32, 1.0, uReveal);
    float rimIn = smoothstep(0.0, 0.55, uReveal);

    vec3 rgb = col * a * form + uRimColor * rim * uRim * rimIn * 0.55;
    float alpha = a * form;
    // Premultiplied output: the rim stays visible (additively) before the body fades in.
    gl_FragColor = vec4(rgb * uFade, alpha * uFade);
    #include <colorspace_fragment>
  }
`;

export interface EagleUniforms {
  uMap: { value: Texture | null };
  uTexel: { value: Vector2 };
  uReveal: { value: number };
  uKey: { value: number };
  uRim: { value: number };
  uFade: { value: number };
  uLightDir: { value: Vector2 };
  uRimColor: { value: Color };
}

export function createEagleMaterial(): ShaderMaterial & { uniforms: EagleUniforms } {
  const uniforms: EagleUniforms = {
    uMap: { value: null },
    uTexel: { value: new Vector2(1 / EAGLE.picture.large.width, 1 / EAGLE.picture.large.height) },
    uReveal: { value: 0 },
    uKey: { value: 1 },
    uRim: { value: 1 },
    uFade: { value: 1 },
    uLightDir: { value: new Vector2(0.55, 0.83) },
    // Electric blue lifted toward the soft accent and white, so the edge reads as light, not paint.
    uRimColor: { value: new Color(PALETTE.accent).lerp(new Color(PALETTE.accentSoft), 0.55).lerp(new Color("#ffffff"), 0.22).multiplyScalar(1.5) },
  };
  return new ShaderMaterial({
    uniforms: uniforms as unknown as ShaderMaterial["uniforms"],
    vertexShader,
    fragmentShader,
    transparent: true,
    premultipliedAlpha: true,
    depthWrite: false,
    toneMapped: false,
  }) as ShaderMaterial & { uniforms: EagleUniforms };
}
