/**
 * Scene registry — the timeline for each chapter that needs one.
 *
 * Chapters stay Server Components and refer to a scene by name
 * (`<ChapterWrapper scene="identity">`); the client-side ScrollScene looks
 * the factory up here and runs it through useMotion. That keeps chapter
 * markup free of client JavaScript while every timeline lives in one
 * reviewable place, and each chapter can use a different approach.
 *
 * The Arrival hero has its own choreography in src/chapters/Arrival/
 * (it also drives the 3D scene), so it is not registered here.
 *
 * Conventions
 * - Elements opt in with data-attributes (`data-identity="role"`), never
 *   class names, so styling can change without breaking motion.
 * - Initial "hidden" states are set here (inside a motion condition), never
 *   in CSS: without JavaScript or with reduced motion, content is visible.
 * - Selector strings are scoped to the scene root by gsap.matchMedia.
 */
import type { MotionSetup } from "@/hooks/useMotion";
import { gsap, ScrollTrigger } from "./gsap";
import { DURATION, EASE, SCRUB, STAGGER } from "./tokens";

const q = (root: HTMLElement, selector: string) => Array.from(root.querySelectorAll<HTMLElement>(selector));

/**
 * 02 — Identity. Desktop: the stage pins while the headline fills line by
 * line (outline → solid), the portrait frame opens and the facts settle.
 * Tablet and phone: no pin — the same elements simply enter.
 */
const identity: MotionSetup = ({ root, conditions }) => {
  if (!conditions.motion) return;
  const stage = root.querySelector<HTMLElement>('[data-identity="stage"]');
  if (!stage) return;
  const lines = q(root, '[data-identity="line"]');
  const facts = q(root, '[data-identity="facts"] > div');

  if (!conditions.desktop) {
    gsap.from(lines, {
      opacity: 0,
      y: 40,
      stagger: STAGGER.lines,
      duration: DURATION.slow,
      scrollTrigger: { trigger: stage, start: "top 70%", once: true },
    });
    gsap.from('[data-identity="portrait"]', {
      clipPath: "inset(100% 0% 0% 0%)",
      duration: DURATION.cinematic,
      ease: EASE.inOut,
      scrollTrigger: { trigger: '[data-identity="portrait"]', start: "top 85%", once: true },
    });
    gsap.from(facts, {
      opacity: 0,
      y: 16,
      stagger: STAGGER.items,
      duration: DURATION.slow,
      scrollTrigger: { trigger: '[data-identity="facts"]', start: "top 90%", once: true },
    });
    return;
  }

  const tl = gsap.timeline({
    defaults: { ease: EASE.scrub },
    scrollTrigger: {
      trigger: stage,
      start: "top top",
      end: () => `+=${window.innerHeight * 1.6}`,
      pin: stage,
      scrub: SCRUB.smooth,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });
  lines.forEach((line, i) => {
    // Negative top/bottom insets keep ascenders and descenders unclipped.
    tl.fromTo(
      line.querySelector('[data-identity="fill"]'),
      { clipPath: "inset(-20% 100% -30% 0%)" },
      { clipPath: "inset(-20% 0% -30% 0%)", duration: 1 },
      i * 0.8,
    );
  });
  const end = (lines.length - 1) * 0.8 + 1;
  tl.fromTo('[data-identity="portrait"]', { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "power2.inOut" }, 0.1)
    .fromTo(facts, { opacity: 0, y: 16 }, { opacity: 1, y: 0, stagger: 0.18, duration: 0.5 }, end - 0.8)
    .fromTo('[data-identity="progress"]', { scaleX: 0 }, { scaleX: 1, duration: end }, 0)
    .to({}, { duration: 0.35 });
};

/**
 * 03 — Journey. A sticky marker shows the milestone being read (state, so it
 * updates even under reduced motion); with motion, the spine draws with
 * scroll and each milestone rises in.
 */
const journey: MotionSetup = ({ root, conditions }) => {
  const steps = q(root, '[data-journey="step"]');
  const count = root.querySelector<HTMLElement>('[data-journey="count"]');
  const period = root.querySelector<HTMLElement>('[data-journey="period"]');
  const title = root.querySelector<HTMLElement>('[data-journey="title"]');
  let active = -1;

  const activate = (index: number) => {
    if (index === active) return;
    const direction = index > active ? 1 : -1;
    active = index;
    steps.forEach((step, i) => (step.dataset.active = String(i === index)));
    const step = steps[index];
    if (count) count.textContent = String(index + 1).padStart(2, "0");
    if (period) period.textContent = step.dataset.period ?? "";
    if (title) title.textContent = step.dataset.title ?? "";
    if (conditions.motion && count) {
      gsap.fromTo(count, { yPercent: 40 * direction, opacity: 0 }, { yPercent: 0, opacity: 1, duration: DURATION.base, overwrite: true });
    }
  };

  // One tracker for the whole list: the current step is the last one whose
  // top has crossed the reading line. Position-based, so a long jump (menu,
  // deep link) can never leave the marker stale, unlike per-step toggles.
  const list = root.querySelector<HTMLElement>('[data-journey="list"]');
  const sync = () => {
    const line = window.innerHeight * 0.55;
    let index = 0;
    steps.forEach((step, i) => {
      if (step.getBoundingClientRect().top <= line) index = i;
    });
    activate(index);
  };
  if (list) {
    ScrollTrigger.create({
      trigger: list,
      start: "top bottom",
      end: "bottom top",
      onUpdate: sync,
      onRefresh: sync,
      onLeave: () => activate(steps.length - 1),
      onLeaveBack: () => activate(0),
    });
  }
  sync();

  if (!conditions.motion) return () => steps.forEach((step) => delete step.dataset.active);

  gsap.fromTo(
    '[data-journey="spine"]',
    { scaleY: 0 },
    {
      scaleY: 1,
      transformOrigin: "50% 0%",
      ease: EASE.scrub,
      scrollTrigger: { trigger: '[data-journey="list"]', start: "top 55%", end: "bottom 55%", scrub: SCRUB.tight },
    },
  );
  steps.forEach((step) => {
    // fromTo with explicit end values, not from(): the milestone title has a
    // CSS opacity transition (for desktop dimming), and from() re-reads the
    // computed opacity on ScrollTrigger refresh — mid-transition that is ~0,
    // which left every title invisible. clearProps hands opacity back to the
    // stylesheet afterwards, so the dimming of inactive titles works again.
    gsap.fromTo(
      step.querySelectorAll("[data-journey-part]"),
      { opacity: 0, y: 28 },
      {
        opacity: 1,
        y: 0,
        stagger: STAGGER.items,
        duration: DURATION.slow,
        clearProps: "opacity,transform,translate",
        scrollTrigger: { trigger: step, start: "top 78%", once: true },
      },
    );
  });

  return () => steps.forEach((step) => delete step.dataset.active);
};

/**
 * 06 — Vision. The page deepens to navy while Eagle Labs is on screen,
 * Build / Solve / Launch drift at different depths, and a connector draws
 * across the three directions.
 */
const vision: MotionSetup = ({ root, conditions }) => {
  if (!conditions.motion) return;

  gsap
    .timeline({ scrollTrigger: { trigger: root, start: "top 75%", end: "bottom 25%", scrub: true } })
    .fromTo('[data-vision="tone"]', { opacity: 0 }, { opacity: 1, duration: 1, ease: EASE.scrub })
    .to('[data-vision="tone"]', { opacity: 1, duration: 3 })
    .to('[data-vision="tone"]', { opacity: 0, duration: 1, ease: EASE.scrub });

  gsap.utils.toArray<HTMLElement>('[data-vision="word"]', root).forEach((word) => {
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

  gsap.fromTo(
    '[data-vision="connector"]',
    { scaleX: 0 },
    {
      scaleX: 1,
      transformOrigin: "0% 50%",
      ease: EASE.scrub,
      scrollTrigger: { trigger: '[data-vision="directions"]', start: "top 80%", end: "top 35%", scrub: SCRUB.tight },
    },
  );
  gsap.from('[data-vision="direction"]', {
    opacity: 0,
    y: 40,
    stagger: 0.15,
    duration: DURATION.slow,
    scrollTrigger: { trigger: '[data-vision="directions"]', start: "top 75%", once: true },
  });
};

/**
 * 07 — Beyond the Screen. Deliberately slow and quiet: principles rise line
 * by line, the themes surface one at a time, and the light behind them
 * warms gently as the visitor reads.
 */
const beyond: MotionSetup = ({ root, conditions }) => {
  if (!conditions.motion) return;

  gsap.from(q(root, '[data-beyond="line"] > span'), {
    yPercent: 110,
    stagger: 0.14,
    duration: DURATION.cinematic + 0.4,
    scrollTrigger: { trigger: '[data-beyond="lines"]', start: "top 75%", once: true },
  });
  gsap.from(q(root, '[data-beyond="theme"]'), {
    opacity: 0,
    y: 12,
    stagger: 0.2,
    duration: DURATION.slow + 0.4,
    scrollTrigger: { trigger: '[data-beyond="themes"]', start: "top 85%", once: true },
  });
  gsap.fromTo(
    '[data-beyond="glow"]',
    { opacity: 0.2, scale: 0.8 },
    {
      opacity: 1,
      scale: 1.1,
      ease: EASE.scrub,
      scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true },
    },
  );
};

export const scenes = { identity, journey, vision, beyond } satisfies Record<string, MotionSetup>;

export type SceneName = keyof typeof scenes;
