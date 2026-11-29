"use client";

import { openProjectDetails } from "@/components/content/ProjectDetails";

/** A full-cover hit area that opens a project's details — for covers without a gallery. */
export function ProjectCoverButton({ slug, title }: { slug: string; title: string }) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      data-cursor="View"
      onClick={() => openProjectDetails(slug)}
      className="absolute inset-0 block h-full w-full cursor-pointer focus-visible:outline-offset-[-4px]"
    >
      <span className="sr-only">View details of {title}</span>
    </button>
  );
}
