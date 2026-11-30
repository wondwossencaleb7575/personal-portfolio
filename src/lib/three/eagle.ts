/**
 * The hero eagle: assets, loading and its shader.
 *
 * Source: Caleb's own reference footage of a bald eagle in flight (rights
 * confirmed by Caleb). A 4.2-second stretch of four real wing beats was
 * AI-upscaled 2× (Real-ESRGAN), cut out of the sky frame by frame (BiRefNet
 * matting + colour decontamination), stabilised, made seamlessly loopable
 * and encoded as "stacked alpha" video:
 * the colour frame on top, its matte underneath, in one ordinary video file.
 * That plays in every browser (no alpha-video codec needed); the shader below
 * recombines the two halves. Pipeline: scripts/eagle/build_eagle_assets.py.
 *
 * Honest by construction: this is the real eagle's real wing motion, placed
 * in a 3D environment — a hybrid, not a rigged 3D model. Depth comes from
 * the camera, the dust field and the lighting around it.
 */
import { LinearFilter, NoColorSpace, ShaderMaterial, type Texture, Vector2, Color } from "three";
import { PALETTE } from "./materials";

/** One encoding of the flight loop. `frame` is the size of one half (colour or matte). */
interface EagleVideo {
  webm: string;
  mp4: string;
  frame: { width: number; height: number };
}

export const EAGLE = {
  video: {
    /** Desktop: a Retina screen shows the bird at about 1:1. */
    large: { webm: "/hero/eagle/flight-large.webm", mp4: "/hero/eagle/flight-large.mp4", frame: { width: 1568, height: 896 } },
    /** Tablets and phones. */
    standard: { webm: "/hero/eagle/flight-standard.webm", mp4: "/hero/eagle/flight-standard.mp4", frame: { width: 896, height: 512 } },
  } satisfies Record<"large" | "standard", EagleVideo>,
  /** A single frame with real alpha: reduced motion, blocked autoplay, slow networks. */
  still: { src: "/hero/eagle/still.webp", width: 1568, height: 896 },
  /**
   * World-space height of the eagle's frame (the bird fills about 89% of its width).
   * Kept modest on purpose: the source is 720p, so the bird is never blown up far
   * beyond its real pixels.
   */
  worldHeight: 2.2,
} as const;

/**
 * Picks the encoding the browser can play: VP9 WebM first (smaller), then
 * H.264 MP4 (Safari and older iOS). Returns null when neither is playable.
 */
export function pickEagleSource(video: HTMLVideoElement, size: "large" | "standard"): string | null {
  const v = EAGLE.video[size];
  if (video.canPlayType('video/webm; codecs="vp9"')) return v.webm;
  if (video.canPlayType('video/mp4; codecs="avc1.4D401F"')) return v.mp4;
  return null;
}

/** A muted, inline, looping video element, ready for a VideoTexture. Never added to the DOM. */
export function createEagleVideo(src: string): HTMLVideoElement {
  const video = document.createElement("video");
  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;
  video.setAttribute("playsinline", "");
  video.setAttribute("muted", "");
  video.preload = "auto";
  video.disablePictureInPicture = true;
  video.src = src;
  return video;
}

/** Releases the decoder and network connection held by a video element. */
export function releaseEagleVideo(video: HTMLVideoElement) {
  video.pause();
  video.removeAttribute("src");
  video.load();
}

/** Texture settings shared by the footage and the still: raw values (the shader decodes sRGB itself), no mipmaps. */
export function prepareEagleTexture(texture: Texture) {
  texture.colorSpace = NoColorSpace; // the matte must not be gamma-decoded; colour is decoded in the shader
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.generateMipmaps = false;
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
  uniform sampler2D uMap;
  uniform float uStacked;   // 1: video, colour on top + matte below; 0: RGBA still
  uniform vec2 uTexel;      // one texel of a single frame, in frame UV
  uniform float uReveal;    // 0 → 1: rim first, then the plumage
  uniform float uKey;       // front light on the plumage
  uniform float uRim;       // electric-blue edge light
  uniform float uFade;      // overall visibility (fly-past)
  uniform vec2 uLightDir;   // where the rim light comes from, in frame space
  uniform vec3 uRimColor;
  varying vec2 vUv;

  float matte(vec2 uv) {
    return uStacked > 0.5 ? texture2D(uMap, vec2(uv.x, uv.y * 0.5)).g : texture2D(uMap, uv).a;
  }

  vec3 colour(vec2 uv) {
    if (uStacked > 0.5) return texture2D(uMap, vec2(uv.x, 0.5 + uv.y * 0.5)).rgb; // premultiplied over black
    vec4 t = texture2D(uMap, uv);
    return t.rgb * t.a;
  }

  // Gentle unsharp mask: restores some of the feather detail lost to the
  // source's compression. Applied only inside the bird (no halo at the edge).
  vec3 sharpened(vec2 uv, float a) {
    vec3 c = colour(uv);
    vec3 around = (colour(uv + vec2(uTexel.x, 0.0)) + colour(uv - vec2(uTexel.x, 0.0)) + colour(uv + vec2(0.0, uTexel.y)) + colour(uv - vec2(0.0, uTexel.y))) * 0.25;
    return max(c + (c - around) * 0.3 * smoothstep(0.9, 1.0, a), vec3(0.0)); // light touch: the frames are already upscaled
  }

  vec3 srgbToLinear(vec3 c) {
    return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
  }

  void main() {
    float a = matte(vUv);
    vec3 col = srgbToLinear(sharpened(vUv, a));

    // Grade the overcast daylight footage into the night scene: a touch more
    // contrast, lower exposure, the white head and beak kept natural, only the
    // deepest shadows cooled.
    col = pow(col, vec3(1.22)) * 1.32; // firmer midtones: contrast is most of perceived sharpness
    float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
    col = max(mix(vec3(luma), col, 1.15), vec3(0.0)); // a little more of the plumage's natural brown
    col *= mix(0.45, 1.0, uKey);
    col = mix(col * vec3(0.86, 0.92, 1.08), col, smoothstep(0.0, 0.2, luma));

    // Rim light from the matte's edge: the outward normal of the silhouette,
    // lit from uLightDir. A thin bright edge plus a wider soft falloff.
    vec2 d1 = uTexel * 2.0;
    vec2 d2 = uTexel * 6.0;
    vec2 g1 = vec2(matte(vUv + vec2(d1.x, 0.0)) - matte(vUv - vec2(d1.x, 0.0)), matte(vUv + vec2(0.0, d1.y)) - matte(vUv - vec2(0.0, d1.y)));
    vec2 g2 = vec2(matte(vUv + vec2(d2.x, 0.0)) - matte(vUv - vec2(d2.x, 0.0)), matte(vUv + vec2(0.0, d2.y)) - matte(vUv - vec2(0.0, d2.y)));
    vec2 n = -normalize(g2 + g1 * 2.0 + 1e-5);
    // Only edges turned toward the light catch it — a directional backlight, not an outline.
    float facing = pow(clamp(dot(n, uLightDir), 0.0, 1.0), 1.6);
    float edge = clamp(length(g1) * 0.8, 0.0, 1.0) * 0.8 + clamp(length(g2) * 0.3, 0.0, 1.0) * 0.3;
    float rim = edge * facing * a;

    float form = smoothstep(0.32, 1.0, uReveal);
    float rimIn = smoothstep(0.0, 0.55, uReveal);

    vec3 rgb = col * form + uRimColor * rim * uRim * rimIn * 0.8;
    float alpha = a * form;
    // Premultiplied output: the rim stays visible (additively) before the body fades in.
    gl_FragColor = vec4(rgb * uFade, alpha * uFade);
    #include <colorspace_fragment>
  }
`;

export interface EagleUniforms {
  uMap: { value: Texture | null };
  uStacked: { value: number };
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
    uStacked: { value: 0 },
    uTexel: { value: new Vector2(1 / 1568, 1 / 896) },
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
