import { ChapterLabel, ChapterWrapper } from "@/components/layout/ChapterWrapper";
import { SceneSlot } from "@/components/three/SceneSlot";
import { chapterHeadingId } from "@/data/navigation";
import { profile } from "@/data/profile";

/** Splits a word into masked characters for the intro. Decorative copy only. */
function Letters({ word }: { word: string }) {
  return (
    <span aria-hidden className="line-mask">
      {Array.from(word).map((char, i) => (
        <span
          key={i}
          data-arrival="char"
          className="inline-block transition-[color,font-variation-settings] duration-500 ease-out-expo [font-variation-settings:'wght'_500] pointer-fine:hover:text-accent-soft pointer-fine:hover:[font-variation-settings:'wght'_700]"
        >
          {char}
        </span>
      ))}
    </span>
  );
}

/**
 * 01 — The Arrival.
 * Phase 1: typographic hero, atmosphere, scroll cue and the 3D slot.
 * Phase 2 replaces the placeholder scene inside <SceneSlot>.
 */
export function Arrival() {
  const [first, ...rest] = profile.name.split(" ");

  return (
    <ChapterWrapper id="arrival" layout="full" scene="arrival" className="min-h-svh overflow-clip" stageClassName="relative min-h-svh">
      <div data-arrival="scene" className="absolute inset-0 z-(--z-scene)">
        <SceneSlot />
      </div>

      <div
        data-arrival="content"
        className="gutter relative z-(--z-content) flex min-h-svh flex-col justify-end pt-(--nav-height) pb-[clamp(2.5rem,9vh,6rem)]"
      >
        <ChapterLabel id="arrival" motion={{ "data-arrival": "fade" }} className="mb-8" />

        <p data-arrival="fade" className="label mb-6 text-text md:mb-8">
          {profile.roles.join(" · ")}
        </p>

        <h1 id={chapterHeadingId("arrival")} className="font-display text-mega">
          <span className="sr-only">{profile.name}</span>
          <Letters word={first} />
          <span className="block pl-[0.6em] md:pl-[1.2em]">
            <Letters word={rest.join(" ")} />
          </span>
        </h1>

        <div data-arrival="rule" className="mt-10 h-px w-full bg-line-strong md:mt-14" />

        <div className="mt-6 grid gap-6 md:mt-8 md:grid-cols-12 md:items-end">
          <p data-arrival="fade" className="font-display text-title text-text md:col-span-6">
            {profile.signature}
          </p>
          <dl data-arrival="fade" className="grid grid-cols-2 gap-4 md:col-span-4">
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
            data-arrival="fade"
            className="group hidden items-center gap-3 justify-self-end md:col-span-2 md:flex"
          >
            <span className="label transition-colors duration-300 group-hover:text-text">Scroll</span>
            <span aria-hidden className="relative block h-12 w-px overflow-hidden bg-line">
              <span className="scroll-cue__line absolute inset-0 bg-accent-soft" />
            </span>
          </a>
        </div>
      </div>
    </ChapterWrapper>
  );
}
