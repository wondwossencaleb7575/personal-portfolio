"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { gsap } from "@/lib/animations/gsap";
import { prefersReducedMotion } from "@/lib/animations/media";
import { DURATION, EASE } from "@/lib/animations/tokens";
import { getLenis } from "@/lib/scroll/lenis";

/** Openers by project slug, so other controls (e.g. the cover) can open a project's details. */
const openers = new Map<string, () => void>();

export function openProjectDetails(slug: string): boolean {
  const open = openers.get(slug);
  open?.();
  return Boolean(open);
}

interface ProjectDetailsProps {
  /** Project slug — lets other controls open this dialog. */
  slug: string;
  /** Project title — names the dialog and the trigger. */
  title: string;
  /** Server-rendered detail content. */
  children: ReactNode;
}

/**
 * "View details" for a project: a native <dialog> (modal focus trap, Escape,
 * top layer and focus return are handled by the browser). Smooth scrolling
 * pauses while it is open so its own content scrolls; it slides in from the
 * right on open (fades under reduced motion).
 */
export function ProjectDetails({ slug, title, children }: ProjectDetailsProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const titleId = useId();
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    openers.set(slug, () => {
      // Return focus to whichever control opened it (the cover or the button).
      returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setOpen(true);
    });
    return () => {
      openers.delete(slug);
    };
  }, [slug]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      getLenis()?.stop();
      const panel = dialog.querySelector("[data-dialog-panel]");
      if (prefersReducedMotion()) {
        gsap.fromTo(dialog, { autoAlpha: 0 }, { autoAlpha: 1, duration: DURATION.fast });
      } else {
        gsap.fromTo(dialog, { autoAlpha: 0 }, { autoAlpha: 1, duration: DURATION.base, ease: "none" });
        gsap.fromTo(panel, { xPercent: 12 }, { xPercent: 0, duration: DURATION.slow, ease: EASE.out });
      }
    }
  }, [open]);

  // The dialog can close itself (Escape); keep state and scrolling in sync.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => {
      setOpen(false);
      getLenis()?.start();
      // preventScroll keeps the visitor exactly where they were.
      (returnFocusRef.current ?? triggerRef.current)?.focus({ preventScroll: true });
      returnFocusRef.current = null;
    };
    dialog.addEventListener("close", onClose);
    return () => {
      dialog.removeEventListener("close", onClose);
      if (dialog.open) {
        dialog.close();
        getLenis()?.start();
      }
    };
  }, []);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          returnFocusRef.current = triggerRef.current;
          setOpen(true);
        }}
        data-cursor="Open"
        className="press group/details label inline-flex items-center gap-3 rounded-full border border-line-strong px-5 py-3 text-text transition-colors duration-300 hover:border-accent-soft hover:text-accent-soft"
      >
        View details<span className="sr-only"> of {title}</span>
        <span aria-hidden className="transition-transform duration-500 ease-out-expo group-hover/details:translate-x-1">
          →
        </span>
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        data-lenis-prevent
        onClick={(event) => {
          // Clicking the backdrop (the dialog element itself) closes it.
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-0 ml-auto h-dvh max-h-none w-full max-w-3xl bg-transparent p-0 text-text backdrop:bg-bg/80 backdrop:backdrop-blur-sm"
      >
        <div data-dialog-panel className="flex min-h-full flex-col border-l border-line bg-surface">
          <div className="gutter sticky top-0 z-10 flex items-center justify-between gap-6 border-b border-line bg-surface/95 py-5">
            <p id={titleId} className="font-display text-title">
              {title}
            </p>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              className="press label shrink-0 rounded-full border border-line-strong px-4 py-2 text-text transition-colors hover:border-accent-soft"
            >
              Close<span className="sr-only"> {title} details</span>
            </button>
          </div>
          <div className="gutter flex-1 py-10">{open && children}</div>
        </div>
      </dialog>
    </>
  );
}
