/**
 * The no-WebGL (and pre-WebGL) atmosphere: layered CSS light, no canvas.
 * Always rendered beneath the 3D scene, so the hero never looks empty —
 * while the scene loads, if WebGL is missing, or if the context is lost.
 */
export function SceneFallback() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="scene-fallback__orb absolute top-[8%] right-[-18%] aspect-square w-[min(110vw,68rem)] rounded-full bg-[radial-gradient(circle_at_40%_40%,var(--color-glow)_0%,var(--color-glow-faint)_38%,transparent_68%)] blur-2xl md:right-[-6%]" />
      <div className="absolute top-[18%] right-[4%] aspect-square w-[min(70vw,40rem)] rounded-full border border-line md:right-[12%]" />
      <div className="absolute top-[26%] right-[12%] aspect-square w-[min(48vw,26rem)] rounded-full border border-line-strong/40 md:right-[20%]" />
      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-bg to-transparent" />
    </div>
  );
}
