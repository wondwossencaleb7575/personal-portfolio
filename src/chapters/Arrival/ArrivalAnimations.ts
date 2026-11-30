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
 *   01 Reveal          (time-based, after the preloader) the rim light finds
 *                       the eagle in the dark, then it glides in from depth;
 *                       headline lines rise
 *   02 Identity        headline leaves; CALEB rises; roles arrive; the eagle
 *                       lifts above the name as the camera eases in
 *   03 Immersion       text clears; the camera closes in and travels with the
 *                       eagle (dust streams past); key light drops, rim rises
 *   04 Transformation  the eagle banks away to the right and its wing beat
 *                       calms; Build. Solve. Launch. step in on the left
 *   05 Transition      the eagle beats harder and flies up past the viewer;
 *                       outro + cue; the pin releases, and as Identity rises
 *                       the 3D world recedes (hand-off into Chapter 02)
 * Phones (motion allowed) — natural scroll; text blocks reveal on entry and
 *   the eagle flies on with the hero's scroll progress (no pin).
 * Reduced motion — no timeline: a still frame of the eagle and a static,
 *   stacked layout.
 */
import type { MotionSetup } from "@/hooks/useMotion";
import { gsap } from "@/lib/animations/gsap";
import { DURATION, EASE, SCRUB, STAGGER } from "@/lib/animations/tokens";
import { heroState, onHeroSceneReady, resetHeroState, type HeroState } from "@/lib/three/heroState";
import { isSiteReady, onSiteReady } from "@/lib/utils/siteReady";

/** Framing presets per layout (merged over HERO_DEFAULTS). */
const FRAMING = {
  desktop: { shiftX: 0.2, shiftY: 0.1 },
  tablet: { shiftX: 0.12, shiftY: 0.16, radius: 9.4 },
  mobile: { shiftX: 0, shiftY: 0.25, radius: 10.8 },
} satisfies Record<string, Partial<HeroState>>;

/** The still shown under reduced motion: the eagle composed, lit, slightly banked. */
const STILL: Partial<HeroState> = { reveal: 1, bank: 0.06, glow: 0.7, rim: 1, travel: 0 };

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
    .to(heroState, { radius: 8.2, azimuth: 0.06, elevation: 0.1, shiftX: 0.18, shiftY: 0.15, approach: 0.06, rim: 1.05, duration: 2 }, 0);

  // 03 — Immersion (2 → 4.2)
  tl.to('[data-hero-stage="identity"]', { opacity: 0, yPercent: -10, duration: 0.8 }, 3.2).to(
    heroState,
    {
      radius: 6.2, // close, but never magnified past the footage's detail
      azimuth: -0.16,
      elevation: 0.02,
      shiftX: 0,
      shiftY: 0.02,
      fov: 34,
      approach: 0.12,
      bank: -0.08,
      beat: 1.1,
      key: 0.6,
      rim: 1.6,
      glow: 0.85,
      dust: 0.8,
      travel: 1,
      duration: 2.2,
    },
    2,
  );

  // 04 — Transformation (4.2 → 7.2; the bank settles 6.6 → 7.2)
  tl.set('[data-hero-stage="transform"]', { opacity: 1 }, 4.3)
    .fromTo('[data-hero="caption"]', { opacity: 0, x: -28 }, { opacity: 1, x: 0, stagger: 0.55, duration: 0.6 }, 4.4)
    .to(
      heroState,
      {
        radius: 7,
        azimuth: 0.34,
        elevation: 0.12,
        shiftX: 0.22,
        shiftY: 0.04,
        approach: 0.04,
        bank: 0.16,
        beat: 0.78,
        glow: 1,
        key: 0.85,
        rim: 1.3,
        travel: 0.55,
        duration: 2.4, // completes before the captions leave, so the composed bank holds a beat
      },
      4.2,
    )
    .to('[data-hero-stage="transform"]', { opacity: 0, duration: 0.5 }, 6.9);

  // 05 — Transition (7.2 → 10)
  tl.to(
    heroState,
    {
      radius: 8.2,
      azimuth: 0.1,
      elevation: 0.06,
      shiftX: 0.1,
      shiftY: 0.1,
      fov: 30,
      approach: 1, // flies toward the camera and up past the viewer, fading as it passes
      bank: -0.04,
      beat: 1.25,
      glow: 0.55,
      key: 1,
      rim: 0.9,
      dust: 1,
      travel: 1.2,
      duration: 2.6,
    },
    7.2,
  )
    .set('[data-hero-stage="outro"]', { opacity: 1 }, 7.7)
    .fromTo('[data-hero="outro"]', { opacity: 0, y: 24 }, { opacity: 1, y: 0, stagger: 0.15, duration: 0.8 }, 7.7)
    .to({}, { duration: 0.4 }, 9.6); // brief hold before the pin releases

  // Hand-off into Chapter 02: as Identity rises, the 3D world recedes —
  // the backdrop dims and pulls back, the halo lowers.
  const next = document.getElementById("identity");
  if (next) {
    gsap
      .timeline({ defaults: { ease: EASE.scrub }, scrollTrigger: { trigger: next, start: "top bottom", end: "top 15%", scrub: true } })
      .to('[data-hero="scene"]', { opacity: 0, scale: 0.92, yPercent: -6, duration: 1 }, 0)
      .to('[data-hero-stage="outro"]', { opacity: 0, duration: 0.5 }, 0)
      .to(heroState, { glow: 0.3, dust: 0.4, travel: 0.4, duration: 1 }, 0);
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

  // The eagle flies on with the hero's own scroll — no pin.
  gsap
    .timeline({
      defaults: { ease: EASE.scrub },
      scrollTrigger: { trigger: root, start: "top top", end: "bottom bottom", scrub: SCRUB.smooth },
    })
    .to(heroState, { radius: 8.2, approach: 0.35, bank: 0.1, glow: 0.9, rim: 1.2, travel: 0.9, azimuth: 0.12, duration: 1 }, 0);

  // Dim the backdrop as text scrolls over it, for legibility.
  gsap.to('[data-hero="scene"]', {
    opacity: 0.4,
    ease: EASE.scrub,
    scrollTrigger: { trigger: root, start: "top top", end: "+=70%", scrub: true },
  });
}
