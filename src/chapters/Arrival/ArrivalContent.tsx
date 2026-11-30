import { ChapterLabel } from "@/components/layout/ChapterWrapper";
import { chapterHeadingId } from "@/data/navigation";
import { profile } from "@/data/profile";

const STAGES = ["Reveal", "Identity", "Immersion", "Transformation", "Transition"];

/**
 * The hero's words, as four stages that ArrivalAnimations choreographs:
 *   headline  → "Building what comes next."              (Stage 01)
 *   identity  → CALEB + Developer · Founder · …           (Stage 02)
 *   transform → Build. / Solve. / Launch.                 (Stage 04)
 *   outro     → Ideas → Code → Impact. + facts + cue      (Stage 05)
 * Server-rendered and complete without JavaScript; animation only reorders
 * what is visible when.
 */
export function ArrivalContent() {
  return (
    <div className="arrival__frame">
      <ChapterLabel id="arrival" motion={{ "data-hero": "fade" }} />

      <div className="arrival__stages">
        {/* Stage 01 — headline */}
        <div data-hero-stage="headline" className="arrival__stage arrival__stage--headline">
          <p data-hero="fade" className="label mb-6 text-text">
            {profile.name} <span className="text-muted">— {profile.company}</span>
          </p>
          <p className="arrival__headline">
            {profile.headline.map((line, i) => (
              <span key={line} className="line-mask">
                <span data-hero="line" className={`block ${i === 1 ? "text-outline" : ""}`}>
                  {line}
                </span>
                {i < profile.headline.length - 1 && " "}
              </span>
            ))}
          </p>
        </div>

        {/* Stage 02 — identity */}
        <div data-hero-stage="identity" className="arrival__stage arrival__stage--identity">
          <p className="label mb-4 flex flex-wrap gap-x-3 gap-y-1 text-text md:mb-2">
            {profile.roles.map((role, i) => (
              <span key={role} data-hero="role" className="whitespace-nowrap">
                {i > 0 && (
                  <span aria-hidden className="mr-3 text-accent">
                    ·
                  </span>
                )}
                {role}
              </span>
            ))}
          </p>
          <h1 id={chapterHeadingId("arrival")} className="arrival__name">
            <span className="sr-only">{profile.name}</span>
            <span aria-hidden className="line-mask">
              <span data-hero="name" className="block">
                {Array.from(profile.firstName).map((char, i) => (
                  <span key={i} className="arrival__letter">
                    {char}
                  </span>
                ))}
              </span>
            </span>
          </h1>
        </div>

        {/* Stage 04 — transformation */}
        <div data-hero-stage="transform" className="arrival__stage arrival__stage--transform">
          <p className="label mb-6">{profile.company} philosophy</p>
          <ol className="grid gap-4 md:gap-5">
            {profile.philosophy.map((word, i) => (
              <li key={word} data-hero="caption" className="flex items-baseline gap-5 border-t border-line pt-4">
                <span className="label w-6 text-accent-soft tabular-nums">0{i + 1}</span>
                <span className={`arrival__caption ${i === 1 ? "text-accent" : ""}`}>{word}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Stage 05 — transition */}
        <div data-hero-stage="outro" className="arrival__stage arrival__stage--outro">
          <div className="mb-6 h-px w-full bg-line-strong" />
          <div className="grid gap-6 md:grid-cols-12 md:items-end">
            <p data-hero="outro" className="font-display text-title text-text md:col-span-6">
              {profile.signature}
            </p>
            <dl data-hero="outro" className="grid grid-cols-2 gap-4 md:col-span-4">
              <div>
                <dt className="label">Founder</dt>
                <dd className="mt-1 text-sm">{profile.company}</dd>
              </div>
              <div>
                <dt className="label">Based in</dt>
                <dd className="mt-1 text-sm">{profile.location}</dd>
              </div>
            </dl>
            <a
              href="#identity"
              data-hero="outro"
              className="group flex items-center gap-3 md:col-span-2 md:justify-self-end"
            >
              <span className="label transition-colors duration-300 group-hover:text-text">Continue</span>
              <span aria-hidden className="relative block h-10 w-px overflow-hidden bg-line">
                <span className="scroll-cue__line absolute inset-0 bg-accent-soft" />
              </span>
            </a>
          </div>
        </div>
      </div>

      {/* Stage progress — decorative, cinematic mode only */}
      <div aria-hidden className="arrival__progress">
        <div className="relative w-px bg-line">
          <div data-hero="progress" className="absolute inset-0 origin-top bg-accent-soft" />
        </div>
        <ol className="label flex flex-col justify-between text-[0.625rem]">
          {STAGES.map((stage, i) => (
            <li key={stage} className="tabular-nums">
              0{i + 1}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
