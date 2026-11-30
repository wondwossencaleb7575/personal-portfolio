import { getImageProps } from "next/image";

/** Poster stills rendered from the live scene (see docs/PHASE2_REPORT.md). */
const POSTERS = {
  desktop: { src: "/hero/origin-desktop.webp", width: 2160, height: 1350 },
  mobile: { src: "/hero/origin-mobile.webp", width: 780, height: 1688 },
};

/**
 * The non-WebGL layer of the hero.
 *
 * - Atmosphere (always): layered CSS light, so the hero is never flat black
 *   while the scene loads.
 * - Poster (only when WebGL is unavailable or the context is lost): a still
 *   rendered from the real 3D scene (public/hero/), so the fallback shows the
 *   same object rather than a generic shape. Loaded only when needed.
 */
export function SceneFallback({ poster = false }: { poster?: boolean }) {
  // When shown, the poster is the hero's largest image: fetch it first.
  const common = { alt: "", sizes: "100vw", loading: "eager" as const, fetchPriority: "high" as const };
  const {
    props: { srcSet: desktop },
  } = getImageProps({ ...common, ...POSTERS.desktop });
  const {
    props: { srcSet: mobile, ...image },
  } = getImageProps({ ...common, ...POSTERS.mobile });

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="scene-fallback__orb absolute top-[2%] right-[-30%] aspect-square w-[min(120vw,70rem)] rounded-full bg-[radial-gradient(circle_at_45%_45%,var(--color-glow-faint)_0%,rgb(22_119_255/0.06)_40%,transparent_68%)] blur-2xl md:right-[-8%]" />
      {poster && (
        <picture>
          <source media="(min-width: 768px)" srcSet={desktop} />
          <source srcSet={mobile} />
          <img
            {...image}
            alt=""
            className="absolute inset-0 h-full w-full animate-[fade-in_1s_ease-out_both] object-cover"
          />
        </picture>
      )}
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-bg to-transparent" />
    </div>
  );
}
