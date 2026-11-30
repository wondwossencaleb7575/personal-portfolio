/**
 * The Arrival choreography — one setup, run by HeroTimeline through useMotion
 * (gsap.matchMedia), so it rebuilds per breakpoint / motion preference and
 * reverts completely on unmount.
 *
 * It animates two kinds of target with the same timeline:
 *   DOM   the four text stages (data-hero-stage / data-hero attributes)
 *   3D    the plain `heroState` object, which the R3F scene reads per frame
 *
 * Desktop & tablet (motion allowed) — pinned, scrubbed, five stages:
 *   01 Reveal          (time-based, after the preloader) environment, lights,
 *                       object fade up; headline lines rise
 *   02 Identity        headline leaves; CALEB rises; roles arrive; camera eases in
 *   03 Immersion       text clears; camera pushes close; key light drops, rim rises
 *   04 Transformation  camera swings to a new angle; iris opens; lattice and
 *                       aligned orbits appear; Build. Solve. Launch. step in
 *   05 Transition      camera pulls back; object settles right; outro + cue;
 *                       the pin releases, and as Identity rises the 3D
 *                       world recedes (hand-off into Chapter 02)
 * Phones (motion allowed) — natural scroll; text blocks reveal on entry and
 *   the object transforms with the hero's scroll progress (no pin).
 * Reduced motion — no timeline: a composed still and a static, stacked layout.
 */
import type { MotionSetup } from "@/hooks/useMotion";
import { gsap } from "@/lib/animations/gsap";
import { DURATION, EASE, SCRUB, STAGGER } from "@/lib/animations/tokens";
import { heroState, onHeroSceneReady, resetHeroState, type HeroState } from "@/lib/three/heroState";
import { isSiteReady, onSiteReady } from "@/lib/utils/siteReady";

/** Framing presets per layout (merged over HERO_DEFAULTS). */
const FRAMING = {
  desktop: { shiftX: 0.2, shiftY: 0.02 },
  tablet: { shiftX: 0.12, shiftY: 0.12, radius: 9.4 },
  mobile: { shiftX: 0, shiftY: 0.24, radius: 9.2 },
} satisfies Record<string, Partial<HeroState>>;

/** The still shown under reduced motion: iris half open, lattice hinted. */
const STILL: Partial<HeroState> = { reveal: 1, open: 0.45, lattice: 0.35, align: 0.5, glow: 0.65, spin: 0.6, tilt: 0.12 };

/** Pinned scroll length in viewport heights. Short enough to never feel empty. */
const PIN_LENGTH = { desktop: 3.2, tablet: 2.2 };

export const arrivalAnimation: MotionSetup = ({ root, conditions }) => {
  const framing = conditions.mobile ? FRAMING.mobile : conditions.tablet ? FRAMING.tablet : FRAMING.desktop;
  resetHeroState(framing);

  if (!conditions.motion) {
    Object.assign(heroState, STILL);
    return () => resetHeroState();
  }

  const cleanups: Array<() => void> = [];
  let disposed = false;

  // ---------------------------------------------------------- Stage 01 intro
  const textIntro = gsap
    .timeline({ paused: true, defaults: { ease: EASE.out } })
    // Quick enough that the headline (the page's LCP) is fully on screen early.
    .from('[data-hero="line"]', { yPercent: 112, stagger: 0.08, duration: 1.15 })
    .from('[data-hero="fade"]', { opacity: 0, y: 14, stagger: STAGGER.items, duration: DURATION.slow }, 0.35);
  const sceneIntro = gsap.to(heroState, { reveal: 1, duration: 2.8, ease: "power2.inOut", paused: true });

  if (isSiteReady()) {
    // Rebuilt after a breakpoint change: no second intro.
    textIntro.progress(1);
    sceneIntro.progress(1);
  } else {
    cleanups.push(onSiteReady(() => textIntro.play()));
  }
  // The 3D reveal waits for both the curtain and a compiled scene.
  cleanups.push(
    onSiteReady(() => {
      if (!disposed) cleanups.push(onHeroSceneReady(() => sceneIntro.play()));
    }),
  );

  if (conditions.mobile) {
    buildMobile(root);
  } else {
    root.dataset.mode = "cinematic";
    cleanups.push(() => delete root.dataset.mode);
    buildCinematic(root, conditions.desktop ? PIN_LENGTH.desktop : PIN_LENGTH.tablet);
  }

  return () => {
    disposed = true;
    cleanups.forEach((fn) => fn());
    resetHeroState();
  };
};

function buildCinematic(root: HTMLElement, pinLength: number) {
  const tl = gsap.timeline({
    defaults: { ease: EASE.scrub },
    scrollTrigger: {
      trigger: root,
      start: "top top",
      end: () => `+=${window.innerHeight * pinLength}`,
      pin: true,
      scrub: SCRUB.smooth,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });

  // Hidden-until-their-stage blocks. Set inside the timeline so reverting restores them.
  tl.set('[data-hero-stage="identity"], [data-hero-stage="transform"], [data-hero-stage="outro"]', { opacity: 0 }, 0);
  tl.fromTo('[data-hero="progress"]', { scaleY: 0 }, { scaleY: 1, duration: 10 }, 0);

  // 02 — Identity (0 → 2)
  tl.to('[data-hero-stage="headline"]', { opacity: 0, yPercent: -18, duration: 0.9 }, 0.15)
    .set('[data-hero-stage="identity"]', { opacity: 1 }, 0.6)
    .fromTo('[data-hero="name"]', { yPercent: 105 }, { yPercent: 0, duration: 1.1, ease: "power3.out" }, 0.6)
    .fromTo('[data-hero="role"]', { opacity: 0, y: 12 }, { opacity: 1, y: 0, stagger: 0.18, duration: 0.5 }, 1.05)
    .to(heroState, { radius: 7.8, azimuth: 0.18, elevation: 0.12, shiftX: 0.23, open: 0.2, rim: 1.05, duration: 2 }, 0);

  // 03 — Immersion (2 → 4.2)
  tl.to('[data-hero-stage="identity"]', { opacity: 0, yPercent: -10, duration: 0.8 }, 3.2).to(
    heroState,
    {
      radius: 5.2,
      azimuth: -0.42,
      elevation: 0.04,
      shiftX: 0,
      shiftY: 0,
      fov: 34,
      spin: 1.1,
      key: 0.5,
      rim: 1.6,
      glow: 0.8,
      dust: 0.55,
      duration: 2.2,
    },
    2,
  );

  // 04 — Transformation (4.2 → 7.2; fully open 6.6 → 7.2)
  tl.set('[data-hero-stage="transform"]', { opacity: 1 }, 4.3)
    .fromTo('[data-hero="caption"]', { opacity: 0, x: -28 }, { opacity: 1, x: 0, stagger: 0.55, duration: 0.6 }, 4.4)
    .to(
      heroState,
      {
        radius: 6.6,
        azimuth: 1.2,
        elevation: 0.44,
        shiftX: 0.2,
        open: 1,
        lattice: 1,
        align: 1,
        glow: 1,
        spin: 2.3,
        tilt: 0.28,
        key: 0.85,
        rim: 1.25,
        duration: 2.4, // completes before the captions leave, so the open form holds a beat
      },
      4.2,
    )
    .to('[data-hero-stage="transform"]', { opacity: 0, duration: 0.5 }, 6.9);

  // 05 — Transition (7.2 → 10)
  tl.to(
    heroState,
    {
      radius: 8.4,
      azimuth: 0.55,
      elevation: 0.2,
      shiftX: 0.24,
      shiftY: 0.06,
      fov: 30,
      open: 0.4,
      lattice: 0.25,
      align: 0.65,
      glow: 0.55,
      spin: 3.3,
      tilt: 0.08,
      key: 1,
      rim: 0.9,
      dust: 1,
      duration: 2.6,
    },
    7.2,
  )
    .set('[data-hero-stage="outro"]', { opacity: 1 }, 7.7)
    .fromTo('[data-hero="outro"]', { opacity: 0, y: 24 }, { opacity: 1, y: 0, stagger: 0.15, duration: 0.8 }, 7.7)
    .to({}, { duration: 0.4 }, 9.6); // brief hold before the pin releases

  // Hand-off into Chapter 02: as Identity rises, the 3D world recedes —
  // the backdrop dims and pulls back, the core light lowers.
  const next = document.getElementById("identity");
  if (next) {
    gsap
      .timeline({ defaults: { ease: EASE.scrub }, scrollTrigger: { trigger: next, start: "top bottom", end: "top 15%", scrub: true } })
      .to('[data-hero="scene"]', { opacity: 0, scale: 0.92, yPercent: -6, duration: 1 }, 0)
      .to('[data-hero-stage="outro"]', { opacity: 0, duration: 0.5 }, 0)
      .to(heroState, { glow: 0.3, dust: 0.4, duration: 1 }, 0);
  }
}

function buildMobile(root: HTMLElement) {
  // Text after the headline reveals as it scrolls into view.
  gsap.utils.toArray<HTMLElement>('[data-hero-stage="identity"], [data-hero-stage="transform"], [data-hero-stage="outro"]', root).forEach((block) => {
    gsap.from(block.children, {
      opacity: 0,
      y: 28,
      stagger: STAGGER.items,
      duration: DURATION.slow,
      scrollTrigger: { trigger: block, start: "top 82%", once: true },
    });
  });

  // The object transforms with the hero's own scroll — no pin.
  gsap
    .timeline({
      defaults: { ease: EASE.scrub },
      scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: SCRUB.smooth },
    })
    .to(heroState, { radius: 7.6, open: 0.95, lattice: 0.7, align: 0.85, glow: 0.9, spin: 2.2, tilt: 0.25, azimuth: 0.9, duration: 1 }, 0);

  // Dim the backdrop as text scrolls over it, for legibility.
  gsap.to('[data-hero="scene"]', {
    opacity: 0.4,
    ease: EASE.scrub,
    scrollTrigger: { trigger: root, start: "top top", end: "+=70%", scrub: true },
  });
}
