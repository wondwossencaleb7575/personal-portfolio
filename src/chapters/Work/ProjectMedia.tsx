import Image from "next/image";
import { PlaceholderChip } from "@/components/content/Editable";
import type { Project, ProjectImage } from "@/data/projects";
import { isPlaceholder } from "@/data/site";
import { cn } from "@/lib/utils/cn";

const TONE = {
  blue: "from-accent/35 via-surface-raised to-bg",
  ice: "from-accent-soft/30 via-surface-raised to-bg",
  navy: "from-surface-raised via-surface to-bg",
} as const;

interface ProjectMediaProps {
  project: Project;
  index: number;
  /** Responsive sizes hint for next/image. */
  sizes: string;
  className?: string;
  priority?: boolean;
}

/**
 * A project's cover: the real screenshot Caleb published, framed on the
 * project's tone; or — when no screenshot exists yet — a clearly marked,
 * replaceable placeholder (never a fabricated interface).
 * `data-track-reveal` lets the showcase wipe it open; the inner layer
 * drifts with `data-track-parallax`.
 */
export function ProjectMedia({ project, index, sizes, className, priority = false }: ProjectMediaProps) {
  const cover = project.images[0];
  const number = String(index + 1).padStart(2, "0");
  const tall = !isPlaceholder(cover) && cover.height > cover.width;

  return (
    <div data-track-reveal className={cn("relative overflow-hidden bg-surface", className)}>
      <div data-track-parallax className={cn("absolute -inset-x-[10%] inset-y-0 bg-linear-to-br", TONE[project.tone])} />
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_right,var(--color-line)_1px,transparent_1px)] bg-size-[10%_100%] opacity-60" />

      {isPlaceholder(cover) ? (
        <div className="absolute inset-0 flex flex-col justify-between p-6">
          <span aria-hidden className="text-outline font-display text-[clamp(5rem,12vw,10rem)] leading-none font-medium tracking-[-0.06em] [-webkit-text-stroke-color:rgb(233_238_247/0.3)]">
            {number}
          </span>
          <PlaceholderChip hint={cover.hint} className="self-start" />
        </div>
      ) : (
        <Screenshot image={cover} tall={tall} sizes={sizes} priority={priority} />
      )}
    </div>
  );
}

function Screenshot({ image, tall, sizes, priority }: { image: ProjectImage; tall: boolean; sizes: string; priority: boolean }) {
  return (
    <div className={cn("absolute inset-0 flex items-center justify-center", tall ? "p-[6%]" : "p-[5%] pb-0 items-end")}>
      <Image
        src={image.src}
        alt={image.alt}
        width={image.width}
        height={image.height}
        sizes={sizes}
        priority={priority}
        className={cn(
          "relative shadow-[0_30px_80px_-20px_rgb(0_0_0/0.8)] ring-1 ring-line-strong transition-transform duration-700 ease-out-expo group-hover/project:scale-[1.025]",
          tall ? "h-full w-auto rounded-md object-contain" : "w-full rounded-t-md object-cover object-top",
        )}
      />
    </div>
  );
}
