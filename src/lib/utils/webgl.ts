let cached: boolean | null = null;

/** Renderer names of CPU (software) WebGL implementations. */
const SOFTWARE_RENDERER = /swiftshader|llvmpipe|softpipe|software|microsoft basic render/i;

/**
 * True when the browser can run WebGL *with hardware acceleration*.
 *
 * Software WebGL (SwiftShader, llvmpipe — used when a GPU is blocklisted, in
 * many VMs and some low-end devices) runs every frame on the CPU and can
 * block the main thread for seconds, so those visitors get the static
 * poster instead of a stuttering scene. Detection:
 *  1. `failIfMajorPerformanceCaveat` — the browser refuses a context it
 *     knows would be slow;
 *  2. the unmasked renderer name, where the browser exposes it.
 * `?webgl=force` skips the hardware check (QA in software-rendered
 * environments); `?webgl=off` forces the fallback.
 * The result is cached; the probe context is released immediately.
 */
export function supportsWebGL(): boolean {
  if (cached !== null) return cached;
  if (typeof window === "undefined") return false;
  const override = new URLSearchParams(window.location.search).get("webgl");
  if (override === "off") return (cached = false);
  const requireHardware = override !== "force";
  try {
    const canvas = document.createElement("canvas");
    const attributes: WebGLContextAttributes = { failIfMajorPerformanceCaveat: requireHardware };
    const gl = (canvas.getContext("webgl2", attributes) ?? canvas.getContext("webgl", attributes)) as WebGLRenderingContext | null;
    let ok = gl !== null;
    if (gl && requireHardware) {
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
      if (SOFTWARE_RENDERER.test(renderer)) ok = false;
    }
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    cached = ok;
  } catch {
    cached = false;
  }
  return cached;
}
