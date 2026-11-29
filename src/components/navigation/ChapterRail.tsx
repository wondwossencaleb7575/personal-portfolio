"use client";

import { useEffect, useRef } from "react";
import { chapters, type ChapterId } from "@/data/navigation";
import { useActiveChapter } from "@/hooks/useActiveChapter";
import { gsap, ScrollTrigger } from "@/lib/animations/gsap";
import { cn } from "@/lib/utils/cn";

/**
 * Desktop chapter rail: eight segments on the left edge, one per chapter.
 * Each fills with the visitor's progress *through that chapter* (pinned
 * spacing included), the current one is marked, and every segment is a
 * link — so the rail is navigation as well as a progress indicator.
 * The global hairline (ScrollProgress) still shows overall progress.
 */
export function ChapterRail() {
  const fills = useRef<Partial<Record<ChapterId, HTMLSpanElement | null>>>({});
  const active = useActiveChapter();

  useEffect(() => {
    const triggers = chapters.map(({ id }) => {
      const section = document.getElementById(id);
      const fill = fills.current[id];
      if (!section || !fill) return null;
      const set = gsap.quickSetter(fill, "scaleY");
      return ScrollTrigger.create({
        trigger: section,
        start: "top center",
        end: "bottom center",
        // Measured after every pin above it has been laid out.
        refreshPriority: -1,
        onUpdate: (self) => set(self.progress),
        onRefresh: (self) => set(self.progress),
      });
    });
    return () => triggers.forEach((t) => t?.kill());
  }, []);

  return (
    <nav
      aria-label="Chapter progress"
      className="fixed top-1/2 left-4 z-(--z-nav) hidden -translate-y-1/2 lg:block"
    >
      <ol className="flex flex-col gap-2">
        {chapters.map((chapter) => {
          const current = chapter.id === active;
          return (
            <li key={chapter.id}>
              <a
                href={`#${chapter.id}`}
                aria-current={current ? "location" : undefined}
                data-cursor="link"
                className="group relative flex h-7 w-5 items-center justify-center"
              >
                <span className="sr-only">
                  Chapter {chapter.index}: {chapter.title}
                </span>
                <span aria-hidden className={cn("relative block h-full overflow-hidden transition-colors duration-500", current ? "w-0.5 bg-accent/40" : "w-px bg-line")}>
                  <span
                    ref={(el) => {
                      fills.current[chapter.id] = el;
                    }}
                    className="absolute inset-0 origin-top scale-y-0 bg-accent-soft"
                  />
                </span>
                {/* Label on hover / keyboard focus only — the current chapter shows as a brighter track. */}
                <span
                  aria-hidden
                  className="label pointer-events-none absolute left-6 -translate-x-1 rounded-sm bg-bg/80 px-1.5 py-0.5 whitespace-nowrap opacity-0 transition-[opacity,transform] duration-500 ease-out-expo group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
                >
                  <span className="text-accent-soft">{chapter.index}</span>
                  <span className="ml-2 text-text">{chapter.short}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
