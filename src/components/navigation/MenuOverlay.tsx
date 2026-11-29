"use client";

import { useCallback, useEffect, useRef, type MouseEvent, type RefObject } from "react";
import type { Chapter, ChapterId } from "@/data/navigation";
import { profile } from "@/data/profile";
import { useMotion, type MotionContext } from "@/hooks/useMotion";
import { gsap } from "@/lib/animations/gsap";
import { DURATION, EASE, STAGGER } from "@/lib/animations/tokens";
import { getLenis } from "@/lib/scroll/lenis";
import { scrollToTarget } from "@/lib/scroll/scrollTo";
import { cn } from "@/lib/utils/cn";

interface MenuOverlayProps {
  open: boolean;
  onClose: () => void;
  toggleRef: RefObject<HTMLButtonElement | null>;
  activeId: ChapterId;
  chapters: readonly Chapter[];
}

const FOCUSABLE = "a[href], button:not([disabled])";

/**
 * Full-screen chapter index.
 *
 * Accessibility: modal dialog semantics, focus moves in on open and back to
 * the toggle on close, Tab is trapped between the toggle and the links,
 * Escape closes, and the page behind is `inert` and cannot scroll.
 * Motion: a curtain wipe + staggered titles, or a plain fade when reduced
 * motion is preferred. GSAP owns `visibility` so the exit can animate.
 */
export function MenuOverlay({ open, onClose, toggleRef, activeId, chapters }: MenuOverlayProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const navigatingRef = useRef<ChapterId | null>(null);
  const previewRef = useRef<HTMLSpanElement>(null);
  const wasOpenRef = useRef(false);

  const buildTimeline = useCallback(({ root, conditions }: MotionContext) => {
    const tl = gsap.timeline({ paused: true });
    tl.set(root, { visibility: "visible" });

    if (conditions.motion) {
      tl.fromTo(
        root,
        { clipPath: "inset(0% 0% 100% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: DURATION.slow, ease: EASE.inOut },
      ).from(
        '[data-menu="item"]',
        { yPercent: 110, duration: DURATION.slow, stagger: STAGGER.items * 0.6, ease: EASE.out },
        DURATION.slow * 0.45,
      )
        .from('[data-menu="meta"]', { autoAlpha: 0, duration: DURATION.base }, "<0.2");
    } else {
      tl.fromTo(root, { autoAlpha: 0 }, { autoAlpha: 1, duration: DURATION.fast, ease: "none" });
    }

    tl.eventCallback("onReverseComplete", () => gsap.set(root, { visibility: "hidden" }));
    // Rebuilt on breakpoint / preference change: keep the current state.
    if (wasOpenRef.current) tl.progress(1);
    timelineRef.current = tl;

    return () => {
      timelineRef.current = null;
    };
  }, []);

  useMotion(panelRef, buildTimeline);

  // Open / close side effects.
  useEffect(() => {
    const tl = timelineRef.current;
    const page = document.getElementById("page");
    const lenis = getLenis();

    if (open) {
      wasOpenRef.current = true;
      tl?.timeScale(1).play();
      page?.setAttribute("inert", "");
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
      const panel = panelRef.current;
      if (panel) {
        // The timeline reveals on its next tick; focus needs it visible now.
        gsap.set(panel, { visibility: "visible" });
        panel.querySelector<HTMLElement>(FOCUSABLE)?.focus({ preventScroll: true });
      }
      return;
    }

    if (!wasOpenRef.current) return;
    wasOpenRef.current = false;
    tl?.timeScale(1.6).reverse();
    page?.removeAttribute("inert");
    lenis?.start();
    document.documentElement.style.overflow = "";
    const destination = navigatingRef.current;
    navigatingRef.current = null;
    if (destination) {
      // The page is interactive again: hand focus to the chapter we cut to.
      const target = document.getElementById(destination);
      if (target && !target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
      target?.focus({ preventScroll: true });
    } else {
      toggleRef.current?.focus({ preventScroll: true });
    }
  }, [open, toggleRef]);

  // Escape + focus trap while open.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const panel = panelRef.current;
      const toggle = toggleRef.current;
      if (!panel || !toggle) return;
      const focusables = [toggle, ...panel.querySelectorAll<HTMLElement>(FOCUSABLE)];
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const current = document.activeElement;
      if (event.shiftKey && current === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && current === last) {
        event.preventDefault();
        first.focus();
      } else if (!focusables.includes(current as HTMLElement)) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose, toggleRef]);

  // Safety net: never leave the page locked if this unmounts while open.
  useEffect(
    () => () => {
      document.getElementById("page")?.removeAttribute("inert");
      document.documentElement.style.overflow = "";
      getLenis()?.start();
    },
    [],
  );

  /**
   * A cinematic cut, not a long scroll: while the curtain still covers the
   * page, jump straight to the chapter (no scrubbing through every pinned
   * scene in between), then lift the curtain on the destination.
   */
  const navigate = (event: MouseEvent<HTMLAnchorElement>, id: ChapterId) => {
    event.preventDefault();
    navigatingRef.current = id;
    scrollToTarget(id, { immediate: true, updateHash: true });
    onClose();
  };

  /** The large index behind the list mirrors the item under pointer or focus. */
  const preview = (chapter: Chapter) => {
    if (previewRef.current) previewRef.current.textContent = chapter.index;
  };
  const resetPreview = () => {
    const current = chapters.find((c) => c.id === activeId);
    if (current) preview(current);
  };

  return (
    <div
      ref={panelRef}
      id="site-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Site menu"
      inert={!open}
      className="invisible fixed inset-0 z-(--z-menu) flex flex-col overflow-y-auto bg-bg"
      data-lenis-prevent
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_85%_100%,var(--color-glow-faint),transparent_70%)]"
      />
      <span
        ref={previewRef}
        aria-hidden
        data-menu="meta"
        className="text-outline pointer-events-none absolute right-(--gutter) bottom-[12vh] hidden font-display text-[clamp(10rem,22vw,22rem)] leading-none font-medium tracking-[-0.06em] lg:block"
      >
        {chapters.find((c) => c.id === activeId)?.index}
      </span>
      <nav
        aria-label="Chapters"
        onPointerLeave={resetPreview}
        className="gutter relative flex flex-1 flex-col justify-center pt-(--nav-height) pb-10"
      >
        <ol className="grid gap-1 md:grid-cols-2 md:gap-x-16 lg:max-w-[72%]">
          {chapters.map((chapter) => {
            const current = chapter.id === activeId;
            return (
              <li key={chapter.id} className="line-mask">
                <a
                  href={`#${chapter.id}`}
                  data-menu="item"
                  aria-current={current ? "location" : undefined}
                  onClick={(event) => navigate(event, chapter.id)}
                  onPointerEnter={() => preview(chapter)}
                  onFocus={() => preview(chapter)}
                  onBlur={resetPreview}
                  className="group flex items-baseline gap-4 py-1.5 md:py-2.5"
                >
                  <span className={cn("label w-6 shrink-0 tabular-nums", current && "text-accent-soft")}>
                    {chapter.index}
                  </span>
                  <span
                    className={cn(
                      "font-display text-[clamp(2rem,4.6vw,4.25rem)] leading-none font-medium tracking-[-0.04em] transition-[color,transform] duration-500 ease-out-expo group-hover:translate-x-3 group-hover:text-text group-focus-visible:translate-x-3",
                      current ? "text-text" : "text-muted",
                    )}
                  >
                    {chapter.title}
                    <span className="mt-1 block font-mono text-label tracking-[0.06em] text-muted normal-case transition-colors duration-500 group-hover:text-accent-soft group-focus-visible:text-accent-soft">
                      {chapter.summary}
                      {current && <span className="text-accent-soft"> · You are here</span>}
                    </span>
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>
      <div
        data-menu="meta"
        className="gutter relative flex flex-col gap-2 border-t border-line py-6 sm:flex-row sm:justify-between"
      >
        <p className="label">{profile.philosophy.join(" ")}</p>
        <p className="label">
          {profile.company} · {profile.location}
        </p>
      </div>
    </div>
  );
}
