import { PlaceholderChip } from "@/components/content/Editable";
import type { Project, ProjectImage } from "@/data/projects";
import { isPlaceholder, SHOW_PLACEHOLDERS } from "@/data/site";
import { cn } from "@/lib/utils/cn";
import { ProjectCoverButton } from "./ProjectCoverButton";
import { ProjectPreview } from "./ProjectPreview";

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
}

/**
 * A project's cover: the real screenshot Caleb published, framed on the
 * project's tone; or — when no screenshot exists yet — a clearly marked,
 * replaceable placeholder (never a fabricated interface).
 * `data-track-reveal` lets the showcase wipe it open; the inner layer
 * drifts with `data-track-parallax`. The cover opens the project's details
 * (ProjectPreview / ProjectCoverButton).
 */
export function ProjectMedia({ project, index, sizes, className }: ProjectMediaProps) {
  const cover = project.images[0];
  const number = String(index + 1).padStart(2, "0");
  const realImages = project.images.filter((image): image is ProjectImage => !isPlaceholder(image));

  return (
    <div data-track-reveal className={cn("relative overflow-hidden bg-surface", className)}>
      <div data-track-parallax className={cn("absolute -inset-x-[10%] inset-y-0 bg-linear-to-br", TONE[project.tone])} />
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_right,var(--color-line)_1px,transparent_1px)] bg-size-[10%_100%] opacity-60" />

      {isPlaceholder(cover) ? (
        <div className="absolute inset-0 flex flex-col justify-between p-6">
          <span aria-hidden className="text-outline font-display text-[clamp(5rem,12vw,10rem)] leading-none font-medium tracking-[-0.06em] [-webkit-text-stroke-color:rgb(233_238_247/0.3)]">
            {number}
          </span>
          {SHOW_PLACEHOLDERS ? (
            <PlaceholderChip hint={cover.hint} className="relative z-10 self-start" />
          ) : (
            <span className="label relative z-10 self-start rounded-full border border-line-strong bg-bg/70 px-3 py-1 text-text">
              Screenshots coming soon
            </span>
          )}
          <ProjectCoverButton slug={project.slug} title={project.title} />
        </div>
      ) : (
        <ProjectPreview slug={project.slug} title={project.title} images={realImages} sizes={sizes} />
      )}
    </div>
  );
}

