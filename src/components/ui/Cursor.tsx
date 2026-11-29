"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/animations/gsap";

const ENABLE_QUERY = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";
const INTERACTIVE = "a[href], button, [role='button'], summary, label[for], [data-cursor]";

type CursorState = "idle" | "link" | "label";

/**
 * A quiet companion ring for mouse and trackpad users.
 *
 * - The system cursor is NEVER hidden: the ring trails it, it doesn't
 *   replace it, so precision and accessibility are untouched.
 * - Context: grows over links and buttons; over elements with
 *   `data-cursor="<word>"` (e.g. project covers → "View") it opens into a
 *   labelled pill. Purely decorative (aria-hidden), never intercepts clicks.
 * - Enabled only for hover-capable fine pointers with motion allowed;
 *   follows preference changes live. Off on touch devices.
 * - Hidden over open dialogs (they sit in the browser's top layer) and
 *   when the pointer leaves the window.
 */
export function Cursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const ring = ringRef.current;
    const label = labelRef.current;
    if (!ring || !label) return;
    const query = window.matchMedia(ENABLE_QUERY);
    let teardown: (() => void) | null = null;

    const enable = () => {
      const moveX = gsap.quickTo(ring, "x", { duration: 0.45, ease: "power3.out" });
      const moveY = gsap.quickTo(ring, "y", { duration: 0.45, ease: "power3.out" });
      let state: CursorState = "idle";
      let visible = false;

      const setVisible = (next: boolean) => {
        if (next === visible) return;
        visible = next;
        gsap.to(ring, { autoAlpha: next ? 1 : 0, duration: 0.25, overwrite: "auto" });
      };

      const setState = (next: CursorState, text = "") => {
        if (next === state && label.textContent === text) return;
        state = next;
        ring.dataset.state = next;
        label.textContent = text;
      };

      const onMove = (event: PointerEvent) => {
        if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
        const target = event.target as Element | null;
        if (target?.closest("dialog[open]")) {
          setVisible(false);
          return;
        }
        if (!visible) gsap.set(ring, { x: event.clientX, y: event.clientY });
        moveX(event.clientX);
        moveY(event.clientY);
        setVisible(true);

        const interactive = target?.closest<HTMLElement>(INTERACTIVE);
        const word = interactive?.dataset.cursor;
        if (word && word !== "link") setState("label", word);
        else if (interactive) setState("link");
        else setState("idle");
      };
      const onLeave = () => setVisible(false);
      const onDown = () => ring.classList.add("is-pressed");
      const onUp = () => ring.classList.remove("is-pressed");

      window.addEventListener("pointermove", onMove, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave);
      window.addEventListener("pointerdown", onDown, { passive: true });
      window.addEventListener("pointerup", onUp, { passive: true });
      window.addEventListener("blur", onLeave);
      document.documentElement.dataset.cursorEnabled = "true";

      return () => {
        window.removeEventListener("pointermove", onMove);
        document.documentElement.removeEventListener("pointerleave", onLeave);
        window.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("blur", onLeave);
        delete document.documentElement.dataset.cursorEnabled;
        gsap.killTweensOf(ring);
        gsap.set(ring, { autoAlpha: 0 });
      };
    };

    const sync = () => {
      teardown?.();
      teardown = query.matches ? enable() : null;
    };
    sync();
    query.addEventListener("change", sync);
    return () => {
      query.removeEventListener("change", sync);
      teardown?.();
    };
  }, []);

  return (
    <div ref={ringRef} aria-hidden className="cursor" data-state="idle">
      <span ref={labelRef} className="cursor__label" />
    </div>
  );
}
