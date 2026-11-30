import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { chapterHeadingId, type ChapterId } from "@/data/navigation";
import { cn } from "@/lib/utils/cn";
import { ChapterLabel } from "./ChapterWrapper";

interface ChapterHeadingProps {
  id: ChapterId;
  /** Display lines of the h2. Wrap a line in an array `[text, "outline" | "accent"]` to style it. */
  lines: readonly (string | readonly [string, "outline" | "accent" | "muted"])[];
  /** Supporting copy beside (desktop) or below (mobile) the headline. */
  aside?: ReactNode;
  size?: "display" | "headline" | "mega";
  className?: string;
}

const tone = { outline: "text-outline", accent: "text-accent", muted: "text-muted" } as const;

/**
 * The opening of a chapter — one shared transition language:
 * chapter label → hairline draws → headline lines rise from their masks →
 * supporting copy fades in. Each chapter still chooses its own scale and
 * composition around it.
 */
export function ChapterHeading({ id, lines, aside, size = "display", className }: ChapterHeadingProps) {
  return (
    <Reveal variant="lines" as="header" className={cn("grid gap-8 md:grid-cols-12 md:items-end", className)}>
      <div className="md:col-span-12">
        <ChapterLabel id={id} />
        <div data-rule className="mt-5 h-px w-full bg-line" />
      </div>
      <h2
        id={chapterHeadingId(id)}
        className={cn(
          aside ? "md:col-span-8" : "md:col-span-12",
          size === "display" && "text-display",
          size === "headline" && "text-headline",
          size === "mega" && "text-mega",
        )}
      >
        {lines.map((line, i) => {
          const [text, style] = typeof line === "string" ? [line, undefined] : line;
          return (
            <span key={i} className="line-mask">
              <span data-line className={cn("block", style && tone[style])}>
                {text}
              </span>
              {/* A real space between lines, so assistive tech doesn't run words together. */}
              {i < lines.length - 1 && " "}
            </span>
          );
        })}
      </h2>
      {aside && (
        <div data-fade className="max-w-md text-muted md:col-span-4 md:justify-self-end">
          {aside}
        </div>
      )}
    </Reveal>
  );
}
