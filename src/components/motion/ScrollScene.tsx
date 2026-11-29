"use client";

import { useRef, type ReactNode } from "react";
import { useMotion } from "@/hooks/useMotion";
import { scenes, type SceneName } from "@/lib/animations/scenes";

interface ScrollSceneProps {
  name: SceneName;
  className?: string;
  children: ReactNode;
}

/**
 * Client boundary that runs a named scene from the registry against its
 * own element. Server-rendered children pass straight through, so a
 * chapter's content stays in the server HTML.
 */
export function ScrollScene({ name, className, children }: ScrollSceneProps) {
  const ref = useRef<HTMLDivElement>(null);
  useMotion(ref, scenes[name]);

  return (
    <div ref={ref} data-scene={name} className={className}>
      {children}
    </div>
  );
}
