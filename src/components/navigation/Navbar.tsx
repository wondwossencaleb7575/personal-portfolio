"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { chapterCount, chapters, getChapter } from "@/data/navigation";
import { profile } from "@/data/profile";
import { useActiveChapter } from "@/hooks/useActiveChapter";
import { gsap } from "@/lib/animations/gsap";
import { DURATION, EASE } from "@/lib/animations/tokens";
import { subscribeScroll } from "@/lib/scroll/scrollState";
import { MenuOverlay } from "./MenuOverlay";

/**
 * Minimal fixed navigation: wordmark, live chapter indicator, menu toggle.
 * Slides away while reading downward and returns on any upward scroll,
 * keyboard focus, or when the menu is open.
 */
export function Navbar() {
  const [open, setOpen] = useState(false);
  const active = getChapter(useActiveChapter());
  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef(open);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    let hidden = false;
    const setHidden = (next: boolean) => {
      if (next === hidden) return;
      hidden = next;
      gsap.to(header, { yPercent: next ? -100 : 0, duration: DURATION.base, ease: EASE.out, overwrite: true });
    };

    const unsubscribe = subscribeScroll(({ y, direction }) => {
      setHidden(!openRef.current && direction === 1 && y > window.innerHeight * 0.6);
    });
    const onFocusIn = () => setHidden(false);
    header.addEventListener("focusin", onFocusIn);

    return () => {
      unsubscribe();
      header.removeEventListener("focusin", onFocusIn);
      gsap.killTweensOf(header);
    };
  }, []);

  const close = useCallback(() => setOpen(false), []);

  return (
    <>
    <header
      ref={headerRef}
      // Above the menu overlay so the toggle stays reachable while it is open.
      className="gutter fixed inset-x-0 top-0 z-[calc(var(--z-menu)+1)] flex h-(--nav-height) items-center justify-between bg-linear-to-b from-bg/85 to-transparent"
    >
      <a href="#arrival" className="group flex items-baseline gap-3">
        <span className="font-display text-xl font-medium tracking-tight">
          {profile.firstName}
          <span className="text-accent">.</span>
        </span>
        <span className="label hidden transition-colors duration-300 group-hover:text-text sm:inline">
          {profile.company}
        </span>
        {/* Visible text stays part of the accessible name (WCAG 2.5.3). */}
        <span className="sr-only"> — {profile.name}, back to the start</span>
      </a>

      {/* Phones: compact position marker beside the toggle. */}
      <p className="label ml-auto mr-5 flex items-center gap-1.5 tabular-nums md:hidden">
        <span className="sr-only">Current chapter: {active.title}, </span>
        <span aria-hidden className="text-accent-soft">
          {active.index}
        </span>
        <span aria-hidden>/ {String(chapterCount).padStart(2, "0")}</span>
      </p>

      <p className="label hidden items-center gap-3 md:flex">
        <span className="sr-only">Current chapter: </span>
        <span className="text-accent-soft tabular-nums">{active.index}</span>
        <span aria-hidden className="h-px w-6 bg-line-strong" />
        <span className="tabular-nums">{String(chapterCount).padStart(2, "0")}</span>
        <span aria-hidden className="text-line-strong">·</span>
        <span className="text-text">{active.short}</span>
      </p>

      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        aria-controls="site-menu"
        onClick={() => setOpen((value) => !value)}
        className="press group relative flex min-h-11 items-center gap-3 py-2"
      >
        {/* Rolling label: "Menu" slides out as "Close" slides in. */}
        <span className="label relative block h-[1.4em] overflow-hidden text-text">
          <span
            aria-hidden
            className={`block transition-transform duration-500 ease-out-expo ${open ? "-translate-y-1/2" : "translate-y-0"}`}
          >
            <span className="block">Menu</span>
            <span className="block">Close</span>
          </span>
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
        </span>
        <span aria-hidden className="relative block h-3 w-6">
          <span
            className={`absolute left-0 block h-px w-6 bg-text transition-transform duration-500 ease-out-expo ${open ? "top-1.5 rotate-45" : "top-0.5 group-hover:translate-x-1"}`}
          />
          <span
            className={`absolute left-0 block h-px w-6 bg-text transition-transform duration-500 ease-out-expo ${open ? "top-1.5 -rotate-45" : "top-2.5"}`}
          />
        </span>
      </button>
    </header>

    {/* Outside the header: a transformed parent would trap position:fixed. */}
    <MenuOverlay open={open} onClose={close} toggleRef={toggleRef} activeId={active.id} chapters={chapters} />
    </>
  );
}
