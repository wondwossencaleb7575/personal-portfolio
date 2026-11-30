import { ChapterLabel, ChapterWrapper } from "@/components/layout/ChapterWrapper";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { eagleLabs } from "@/data/eagleLabs";
import { chapterHeadingId } from "@/data/navigation";
import { getProject } from "@/data/projects";
import { TeachingGallery } from "./TeachingGallery";

const depths = [0.6, 1.2, 0.9];
const indents = ["md:pl-0", "md:pl-[16%]", "md:pl-[32%]"];

/**
 * 06 — The Vision. Eagle Labs: the wordmark and philosophy at full scale,
 * the statement and long-term aim, then the three directions — each tied
 * back to Caleb's own projects, with planned work marked as planned — and
 * the Academy's teaching gallery. The page deepens to navy while it is on
 * screen (scene `vision`), so the company reads as its own world inside
 * the personal story.
 */
export function Vision() {
  return (
    <ChapterWrapper id="vision" scene="vision" className="overflow-clip" stageClassName="gutter relative isolate">
      {/* Tone shift backdrop: navy depth + a low horizon glow. */}
      <div
        data-vision="tone"
        aria-hidden
        className="pointer-events-none absolute inset-x-0 -inset-y-(--section-pad-y) -z-10 bg-surface bg-[radial-gradient(60%_40%_at_50%_100%,var(--color-glow-faint),transparent_70%)]"
      />

      <header className="grid gap-8 md:grid-cols-12">
        <ChapterLabel id="vision" className="md:col-span-12" />
        <SplitReveal
          as="h2"
          mode="chars"
          id={chapterHeadingId("vision")}
          className="font-display text-[clamp(3.5rem,14vw,15rem)] leading-[0.82] font-medium tracking-[-0.06em] uppercase md:col-span-12"
        >
          <span className="block">Eagle</span>{" "}
          <span className="block pl-[0.5em] text-outline">Labs</span>
        </SplitReveal>
        <Reveal variant="stagger" className="grid gap-6 md:col-span-6 md:col-start-7">
          <p className="text-lead text-text">{eagleLabs.statement}</p>
          <div className="border-l border-accent pl-5">
            <p className="label text-accent-soft">{eagleLabs.ambition.label}</p>
            <p className="mt-2 font-display text-title text-text">{eagleLabs.ambition.text}</p>
            <p className="label mt-3">An ambition, not a claim — the work starts below.</p>
          </div>
        </Reveal>
      </header>

      <p className="my-24 font-display text-mega font-medium md:my-36">
        <span className="sr-only">{eagleLabs.philosophy.join(" ")}</span>
        {eagleLabs.philosophy.map((word, i) => (
          <span
            key={word}
            aria-hidden
            data-vision="word"
            data-depth={depths[i]}
            className={`block uppercase ${indents[i]} ${i === 1 ? "text-accent" : i === 2 ? "text-outline" : ""}`}
          >
            {word}
          </span>
        ))}
      </p>

      <div data-vision="directions">
        <div className="mb-10 flex items-center gap-4">
          <p className="label shrink-0 text-text">Three directions</p>
          <div className="h-px flex-1 bg-line">
            <div data-vision="connector" className="h-px w-full origin-left bg-linear-to-r from-accent to-accent-soft" />
          </div>
        </div>
        <ol className="grid gap-12 md:grid-cols-3 md:gap-8">
          {eagleLabs.directions.map((direction) => (
            <li key={direction.id} data-vision="direction" className="flex flex-col gap-6">
              <p className="font-display text-[clamp(4rem,8vw,7rem)] leading-none font-medium tracking-[-0.06em] text-accent-soft/80">
                {direction.index}
              </p>
              <div>
                <h3 className="text-title">{direction.name}</h3>
                <p className="mt-3 max-w-xs text-muted">{direction.line}</p>
              </div>
              <div className="mt-auto border-t border-line pt-4">
                <p className="label mb-3">Caleb&rsquo;s work here</p>
                {direction.work.length > 0 && (
                  <ul className="grid gap-2">
                    {direction.work.map((slug) => {
                      const project = getProject(slug);
                      if (!project) return null;
                      return (
                        <li key={slug}>
                          <a
                            href={`#project-${slug}`}
                            className="group inline-flex items-baseline gap-2 text-text transition-colors hover:text-accent-soft"
                          >
                            {project.title}
                            <span aria-hidden className="transition-transform duration-500 ease-out-expo group-hover:translate-x-1">
                              →
                            </span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                )}
                {direction.activities.length > 0 && (
                  <ul className={`grid gap-2 ${direction.work.length > 0 ? "mt-3" : ""}`}>
                    {direction.activities.map((activity) => (
                      <li key={activity} className="flex gap-2 text-sm text-muted">
                        <span aria-hidden className="text-accent-soft">
                          —
                        </span>
                        {activity}
                      </li>
                    ))}
                  </ul>
                )}
                {direction.planned.length > 0 && (
                  <div className="mt-4">
                    <p className="label mb-2 text-accent-soft">Planned — not started yet</p>
                    <ul className="grid gap-2">
                      {direction.planned.map((item) => (
                        <li key={item} className="flex gap-2 text-sm text-muted">
                          <span aria-hidden className="text-accent-soft">
                            ○
                          </span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>

      <TeachingGallery />
    </ChapterWrapper>
  );
}
