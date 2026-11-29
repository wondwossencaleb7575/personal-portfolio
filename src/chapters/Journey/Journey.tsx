import { ChapterLabel, ChapterWrapper } from "@/components/layout/ChapterWrapper";
import { chapterHeadingId } from "@/data/navigation";
import { journey } from "@/data/profile";

/**
 * 03 — The Journey. A scroll-drawn timeline.
 * Milestones are listed in order only; dates show as "to be added" until
 * Caleb provides them (see `period` in data/profile.ts).
 */
export function Journey() {
  return (
    <ChapterWrapper id="journey" scene="journey" stageClassName="gutter">
      <header className="grid gap-8 md:grid-cols-12">
        <ChapterLabel id="journey" className="md:col-span-12" />
        <h2 id={chapterHeadingId("journey")} className="text-display md:col-span-8">
          The path <span className="text-outline">so far.</span>
        </h2>
        <p className="max-w-md self-end text-muted md:col-span-4">
          The milestones that shaped how Caleb builds, in the order they happened.
        </p>
      </header>

      <ol data-journey="list" className="relative mt-20 md:mt-28">
        <span aria-hidden className="absolute top-0 bottom-0 left-[0.3125rem] w-px bg-line md:left-[calc(25%+0.3125rem)]">
          <span data-journey="spine" className="absolute inset-0 bg-linear-to-b from-accent to-accent-soft" />
        </span>

        {journey.map((step, i) => (
          <li
            key={step.title}
            data-journey="step"
            className="relative grid gap-3 pb-16 pl-10 last:pb-0 md:grid-cols-4 md:gap-10 md:pb-24 md:pl-0"
          >
            <div className="label flex flex-col gap-1 md:pr-10 md:text-right">
              <span className="text-accent-soft">Step {String(i + 1).padStart(2, "0")}</span>
              <span>{step.period ?? "Date to be added"}</span>
            </div>
            <span
              aria-hidden
              className="absolute top-1 left-0 size-2.75 rounded-full border border-accent-soft bg-bg md:left-1/4"
            />
            <div className="md:col-span-3 md:pl-12">
              <h3 className="text-title">{step.title}</h3>
              <p className="mt-3 max-w-xl text-muted">{step.detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </ChapterWrapper>
  );
}
