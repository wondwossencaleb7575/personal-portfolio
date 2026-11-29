"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { openProjectDetails } from "@/components/content/ProjectDetails";
import type { ProjectImage } from "@/data/projects";
import { cn } from "@/lib/utils/cn";

interface ProjectPreviewProps {
  slug: string;
  title: string;
  images: readonly ProjectImage[];
  sizes: string;
}

const CYCLE_MS = 1600;

/**
 * Interactive cover for a project's real screenshots.
 *
 * - Pointer hover (fine pointers, motion allowed) previews the gallery:
 *   the published screenshots cross-fade in turn.
 * - The same is reachable without hover: dot buttons pick an image (touch,
 *   keyboard), so nothing is hover-only.
 * - The cover itself is the exploration control: it opens the project's
 *   details (keyboard: Enter / Space). The cursor reads "View".
 */
export function ProjectPreview({ slug, title, images, sizes }: ProjectPreviewProps) {
  const [index, setIndex] = useState(0);
  const timer = useRef<number | null>(null);
  const tall = images[0].height > images[0].width;
  const multiple = images.length > 1;

  const stop = () => {
    if (timer.current !== null) window.clearInterval(timer.current);
    timer.current = null;
  };
  const start = () => {
    if (!multiple || timer.current !== null) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return;
    timer.current = window.setInterval(() => setIndex((i) => (i + 1) % images.length), CYCLE_MS);
  };

  useEffect(() => stop, []);

  return (
    <div className="absolute inset-0" onPointerEnter={start} onPointerLeave={stop}>
      <button
        type="button"
        aria-haspopup="dialog"
        data-cursor="View"
        onClick={() => openProjectDetails(slug)}
        className="absolute inset-0 block h-full w-full cursor-pointer focus-visible:outline-offset-[-4px]"
      >
        <span className="sr-only">View details of {title}</span>
        {images.map((image, i) => (
          <span
            key={image.src}
            aria-hidden={i !== index}
            className={cn(
              "absolute inset-0 flex justify-center transition-opacity duration-700 ease-out",
              tall ? "items-center p-[6%]" : "items-end p-[5%] pb-0",
              i === index ? "opacity-100" : "opacity-0",
            )}
          >
            <Image
              src={image.src}
              alt={i === index ? image.alt : ""}
              width={image.width}
              height={image.height}
              sizes={sizes}
              className={cn(
                "relative shadow-[0_30px_80px_-20px_rgb(0_0_0/0.8)] ring-1 ring-line-strong transition-transform duration-700 ease-out-expo group-hover/project:scale-[1.03] group-hover/project:-translate-y-1",
                tall ? "h-full w-auto rounded-md object-contain" : "w-full rounded-t-md object-cover object-top",
              )}
            />
          </span>
        ))}
      </button>

      {multiple && (
        <div className="absolute right-3 bottom-3 z-10 flex gap-1.5 rounded-full bg-bg/70 px-2 py-1.5 backdrop-blur-sm">
          {images.map((image, i) => (
            <button
              key={image.src}
              type="button"
              aria-label={`Show image ${i + 1} of ${images.length}`}
              aria-pressed={i === index}
              onClick={() => {
                stop();
                setIndex(i);
              }}
              className="press flex size-6 items-center justify-center"
            >
              <span
                aria-hidden
                className={cn("block size-1.5 rounded-full transition-all duration-300", i === index ? "w-4 bg-accent-soft" : "bg-text/40")}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
