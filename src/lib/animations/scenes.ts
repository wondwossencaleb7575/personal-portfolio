/**
 * Scene registry — the timeline for each chapter that needs one.
 *
 * Chapters stay Server Components and refer to a scene by name
 * (`<ChapterWrapper scene="identity">`); the client-side ScrollScene looks
 * the factory up here and runs it through useMotion. That keeps chapter
 * markup free of client JavaScript while every timeline lives in one
 * reviewable place, and each chapter can use a different approach.
 *
 * Conventions
 * - Elements opt in with data-attributes (`data-identity="role"`), never
 *   class names, so styling can change without breaking motion.
 * - Initial "hidden" states are set here (inside a motion condition), never
 *   in CSS: without JavaScript or with reduced motion, content is visible.
 * - Selector strings are scoped to the scene root by gsap.matchMedia.
 */
import type { MotionSetup } from "@/hooks/useMotion";
import { onSiteReady } from "@/lib/utils/siteReady";
import { gsap } from "./gsap";
import { DURATION, EASE, SCRUB, STAGGER } from "./tokens";

const q = (root: HTMLElement, selector: string) => Array.from(root.querySelectorAll<HTMLElement>(selector));

/** 01 — Arrival: intro after the preloader, then the hero recedes on scroll. */
const arrival: MotionSetup = ({ root, conditions }) => {
  if (!conditions.motion) return;

  const intro = gsap
    .timeline({ paused: true, defaults: { ease: EASE.out, duration: DURATION.cinematic } })
    .from('[data-arrival="char"]', { yPercent: 115, stagger: STAGGER.chars })
    .from('[data-arrival="rule"]', { scaleX: 0, transformOrigin: "0% 50%", duration: DURATION.slow }, 0.3)
    .from('[data-arrival="fade"]', { autoAlpha: 0, y: 24, stagger: STAGGER.items, duration: DURATION.slow }, 0.45);

  const stopWaiting = onSiteReady(() => intro.play());

  gsap.to('[data-arrival="content"]', {
    yPercent: -14,
    autoAlpha: 0,
    ease: EASE.scrub,
    scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
  });
  gsap.to('[data-arrival="scene"]', {
    yPercent: 18,
    scale: 0.9,
    ease: EASE.scrub,
    scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
  });

  return stopWaiting;
};

/**
 * 02 — Identity: the representative PINNED sequence.
 * Each role fills from outline to solid as the visitor scrolls; its detail
 * line follows. Pinned on tablet/desktop only; mobile gets light reveals
 * and natural scrolling.
 */
const identity: MotionSetup = ({ root, conditions }) => {
  if (!conditions.motion) return;

  const rows = q(root, '[data-identity="row"]');

  if (conditions.mobile) {
    rows.forEach((row) => {
      gsap.from(row, {
        autoAlpha: 0,
        y: 32,
        duration: DURATION.slow,
        scrollTrigger: { trigger: row, start: "top 85%", once: true },
      });
    });
    return;
  }

  const tl = gsap.timeline({
    defaults: { ease: EASE.scrub },
    scrollTrigger: {
      trigger: root,
      start: "top top",
      end: () => `+=${window.innerHeight * (conditions.desktop ? 2.4 : 1.6)}`,
      pin: true,
      scrub: SCRUB.smooth,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });

  rows.forEach((row, i) => {
    const fill = row.querySelector('[data-identity="fill"]');
    const detail = row.querySelector('[data-identity="detail"]');
    // Negative top/bottom insets keep ascenders and descenders unclipped.
    tl.fromTo(fill, { clipPath: "inset(-20% 100% -30% 0%)" }, { clipPath: "inset(-20% 0% -30% 0%)", duration: 1 }, i);
    tl.fromTo(detail, { autoAlpha: 0, x: -16 }, { autoAlpha: 1, x: 0, duration: 0.5 }, i + 0.45);
  });

  tl.fromTo('[data-identity="progress"]', { scaleX: 0 }, { scaleX: 1, duration: rows.length, transformOrigin: "0% 50%" }, 0);
  tl.fromTo('[data-identity="summary"]', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.6 }, rows.length - 0.2);
  // A short hold so the final state can be read before the pin releases.
  tl.to({}, { duration: 0.4 });
};

/** 03 — Journey: the timeline spine draws with scroll; steps arrive in turn. */
const journey: MotionSetup = ({ root, conditions }) => {
  if (!conditions.motion) return;

  gsap.fromTo(
    '[data-journey="spine"]',
    { scaleY: 0 },
    {
      scaleY: 1,
      transformOrigin: "50% 0%",
      ease: EASE.scrub,
      scrollTrigger: { trigger: '[data-journey="list"]', start: "top 65%", end: "bottom 65%", scrub: SCRUB.tight },
    },
  );

  q(root, '[data-journey="step"]').forEach((step) => {
    gsap.from(step.children, {
      autoAlpha: 0,
      y: 28,
      stagger: STAGGER.items,
      duration: DURATION.slow,
      scrollTrigger: { trigger: step, start: "top 75%", once: true },
    });
  });
};

/** 06 — Vision: Build / Solve / Launch drift at different depths. */
const vision: MotionSetup = ({ conditions }) => {
  if (!conditions.motion) return;

  gsap.utils.toArray<HTMLElement>('[data-vision="word"]').forEach((word) => {
    const depth = Number(word.dataset.depth ?? 1) * (conditions.mobile ? 0.5 : 1);
    gsap.fromTo(
      word,
      { yPercent: 30 * depth },
      {
        yPercent: -30 * depth,
        ease: EASE.scrub,
        scrollTrigger: { trigger: word, start: "top bottom", end: "bottom top", scrub: true },
      },
    );
  });
};

/** 07 — Beyond: principles rise line by line out of masks. */
const beyond: MotionSetup = ({ root, conditions }) => {
  if (!conditions.motion) return;

  gsap.from(q(root, '[data-beyond="line"] > span'), {
    yPercent: 110,
    stagger: STAGGER.lines,
    duration: DURATION.cinematic,
    scrollTrigger: { trigger: '[data-beyond="lines"]', start: "top 75%", once: true },
  });
};

export const scenes = { arrival, identity, journey, vision, beyond } satisfies Record<string, MotionSetup>;

export type SceneName = keyof typeof scenes;
