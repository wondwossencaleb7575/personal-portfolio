import Image from "next/image";
import { Editable, PlaceholderChip } from "@/components/content/Editable";
import { ChapterLabel, ChapterWrapper } from "@/components/layout/ChapterWrapper";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { chapterHeadingId } from "@/data/navigation";
import { identityContent as content } from "@/data/profile";

/**
 * 02 — The Identity. Editorial introduction in two movements:
 *
 *   stage     (pinned on desktop) the headline fills line by line from
 *             outline to solid while the portrait frame opens and the
 *             facts strip settles — scene `identity` in scenes.ts
 *   intro     Caleb's own introduction (verbatim), then the intersection
 *             as a typographic equation
 */
export function Identity() {
  return (
    <ChapterWrapper id="identity" layout="pinned" scene="identity">
      <div
        data-identity="stage"
        className="gutter relative flex min-h-svh flex-col justify-center gap-10 py-[calc(var(--nav-height)+2rem)] lg:gap-14"
      >
        <div className="flex items-center justify-between gap-6">
          <ChapterLabel id="identity" />
          <div aria-hidden className="hidden h-px w-40 bg-line lg:block">
            <div data-identity="progress" className="h-px w-full origin-left bg-accent-soft" />
          </div>
        </div>

        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <h2
            id={chapterHeadingId("identity")}
            className="font-display text-[clamp(2.75rem,7.4vw,8.25rem)] leading-[0.92] font-medium tracking-[-0.045em] lg:col-span-8"
          >
            {content.headline.map((line, i) => (
              <span key={line} data-identity="line" className="relative block">
                <span className="text-outline">{line}</span>
                <span data-identity="fill" aria-hidden className="absolute inset-0 text-text">
                  {line}
                </span>
                {i < content.headline.length - 1 && " "}
              </span>
            ))}
          </h2>

          <figure
            data-identity="portrait"
            className="relative aspect-4/5 w-full max-w-sm overflow-hidden border border-line bg-surface lg:col-span-4 lg:max-w-none lg:justify-self-end"
          >
            <Editable
              value={content.portrait}
              fallback={(p) => (
                <div className="absolute inset-0 flex flex-col justify-between p-5">
                  <div
                    aria-hidden
                    className="absolute inset-0 bg-[radial-gradient(70%_55%_at_60%_35%,var(--color-glow-faint),transparent_70%),linear-gradient(to_right,var(--color-line)_1px,transparent_1px)] bg-size-[100%_100%,20%_100%]"
                  />
                  <span className="label relative">Portrait</span>
                  <PlaceholderChip hint={p.hint} className="relative self-start" />
                </div>
              )}
            >
              {(photo) => (
                <>
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(min-width: 1024px) 30vw, min(90vw, 24rem)"
                    className="object-cover object-[50%_30%]"
                  />
                  {/* Grounds the photo in the page; the image itself is untouched. */}
                  <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-bg/80 to-transparent" />
                  <figcaption className="label absolute bottom-4 left-4 text-text">Caleb Wondwossen</figcaption>
                </>
              )}
            </Editable>
          </figure>
        </div>

        <dl data-identity="facts" className="grid grid-cols-2 gap-y-6 border-t border-line pt-6 md:grid-cols-4">
          {content.facts.map((fact) => (
            <div key={fact.label}>
              <dt className="label">{fact.label}</dt>
              <dd className="mt-2 font-display text-lg text-text md:text-xl">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="gutter pt-[clamp(4rem,10vh,8rem)] pb-(--section-pad-y)">
        <Reveal variant="stagger" className="grid gap-6 lg:grid-cols-12">
          <p className="label lg:col-span-8 lg:col-start-2">In his words</p>
          <blockquote className="grid gap-6 lg:col-span-8 lg:col-start-2">
            <SplitReveal as="p" mode="words-scrub" className="font-display text-[clamp(1.4rem,2.3vw,2.2rem)] leading-snug tracking-[-0.015em] text-text">
              <span aria-hidden className="text-accent">
                &ldquo;
              </span>
              {content.intro[0]}
            </SplitReveal>
            <p className="text-lead text-muted">
              {content.intro[1]}
              <span aria-hidden className="text-accent">
                &rdquo;
              </span>
            </p>
            <footer className="label text-text">— Caleb Wondwossen</footer>
          </blockquote>
        </Reveal>

        <div className="mt-24 lg:mt-36">
          <p className="label mb-8">Where it meets</p>
          <Reveal as="ol" variant="stagger" className="grid gap-8 lg:grid-cols-4 lg:gap-6">
            {content.intersection.map((part, i) => (
              <li key={part.name} className="flex flex-col gap-4 lg:flex-row lg:gap-6">
                <div className="flex-1 border-t border-line pt-5">
                  <p className="font-display text-title">{part.name}</p>
                  <p className="mt-3 max-w-xs text-muted">{part.line}</p>
                </div>
                <span aria-hidden className="font-display text-title text-accent lg:pt-4">
                  {i === content.intersection.length - 1 ? "=" : "+"}
                </span>
              </li>
            ))}
            <li className="border-t border-accent pt-5">
              <p className="font-display text-title text-accent-soft">Digital experiences.</p>
              <p className="mt-3 max-w-xs text-muted">What the three add up to — and what every project here sets out to be.</p>
            </li>
          </Reveal>
        </div>
      </div>
    </ChapterWrapper>
  );
}
