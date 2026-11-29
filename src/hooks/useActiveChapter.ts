"use client";

import { useSyncExternalStore } from "react";
import { chapters, type ChapterId } from "@/data/navigation";

/**
 * The chapter currently crossing the middle of the viewport.
 *
 * One shared IntersectionObserver for the whole app (navbar, chapter rail,
 * ambient light all subscribe to the same store). Native, never stale when
 * pinned sections add spacing, and it only notifies when the active chapter
 * actually changes — not once per scroll frame.
 */
let active: ChapterId = chapters[0].id;
const listeners = new Set<() => void>();
let observer: IntersectionObserver | null = null;

function start() {
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const id = (entry.target as HTMLElement).dataset.chapter as ChapterId;
        if (id !== active) {
          active = id;
          listeners.forEach((listener) => listener());
        }
      }
    },
    // A 0px-tall band across the vertical centre of the viewport.
    { rootMargin: "-50% 0px -50% 0px" },
  );
  chapters.forEach(({ id }) => {
    const el = document.getElementById(id);
    if (el) observer?.observe(el);
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!observer) start();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      observer?.disconnect();
      observer = null;
    }
  };
}

const getSnapshot = () => active;
const getServerSnapshot = () => chapters[0].id;

export function useActiveChapter(): ChapterId {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
