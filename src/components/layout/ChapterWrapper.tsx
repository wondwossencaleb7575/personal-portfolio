import type { ReactNode } from "react";
import { ScrollScene } from "@/components/motion/ScrollScene";
import { chapterCount, chapterHeadingId, getChapter, type ChapterId } from "@/data/navigation";
import type { SceneName } from "@/lib/animations/scenes";
import { cn } from "@/lib/utils/cn";

/**
 * - `flow`: a standard vertical section with chapter padding.
 * - `full`: a vertical, full-bleed section that manages its own spacing.
 * - `pinned`: the scene pins its stage for a scrubbed sequence (the scene
 *   decides the pin length and which breakpoints pin).
 * - `horizontal`: the content is a HorizontalTrack, which pins itself.
 */
export type ChapterLayout = "flow" | "full" | "pinned" | "horizontal";

interface ChapterWrapperProps {
  id: ChapterId;
  layout?: ChapterLayout;
  /** Name of a scene in src/lib/animations/scenes.ts to run on this chapter. */
  scene?: SceneName;
  className?: string;
  /** Classes for the scene stage (the element that pins, when pinned). */
  stageClassName?: string;
  children: ReactNode;
}

/**
 * The semantic and structural frame for every chapter. A Server Component:
 * it only adds client JavaScript when a scene is requested.
 *
 * The section is the navigation target and the active-chapter marker; the
 * optional scene stage inside it is what animates or pins, so pin spacing
 * stays inside the section and anchors keep landing on its top edge.
 */
export function ChapterWrapper({ id, layout = "flow", scene, className, stageClassName, children }: ChapterWrapperProps) {
  return (
    <section
      id={id}
      data-chapter={id}
      data-layout={layout}
      aria-labelledby={chapterHeadingId(id)}
      tabIndex={-1}
      className={cn("relative", layout === "flow" && "chapter-pad", className)}
    >
      {scene ? (
        <ScrollScene name={scene} className={stageClassName}>
          {children}
        </ScrollScene>
      ) : (
        children
      )}
    </section>
  );
}

interface ChapterLabelProps {
  id: ChapterId;
  className?: string;
  /** Extra attributes for animation hooks, e.g. { "data-arrival": "fade" }. */
  motion?: Record<`data-${string}`, string>;
}

/** The "04 / 08 — The Work" marker that opens each chapter. */
export function ChapterLabel({ id, className, motion }: ChapterLabelProps) {
  const chapter = getChapter(id);
  return (
    <p className={cn("label flex items-center gap-3", className)} {...motion}>
      <span className="text-accent-soft">{chapter.index}</span>
      <span aria-hidden className="h-px w-8 bg-line-strong" />
      <span>
        <span className="sr-only">Chapter {chapter.index} of {String(chapterCount).padStart(2, "0")}: </span>
        {chapter.title}
      </span>
    </p>
  );
}
