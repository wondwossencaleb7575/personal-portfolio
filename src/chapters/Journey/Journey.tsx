import { ChapterHeading } from "@/components/layout/ChapterHeading";
import { ChapterWrapper } from "@/components/layout/ChapterWrapper";
import { journey } from "@/data/journey";
import { isPlaceholder } from "@/data/site";
import { Milestone } from "./Milestone";

/**
 * 03 — The Journey. Desktop: a sticky giant marker on the left mirrors the
 * milestone being read on the right, while the spine draws with scroll.
 * Phones and tablets: a single vertical column, each step carrying its own
 * number. Content lives in data/journey.ts.
 */
export function Journey() {
  const first = journey[0];
  const total = String(journey.length).padStart(2, "0");

  return (
    <ChapterWrapper id="journey" scene="journey" stageClassName="gutter">
      <ChapterHeading
        id="journey"
        lines={["The path", ["so far.", "outline"]]}
        aside="From a first line of code in Grade 9 to teaching at Eagle Labs Academy — the milestones so far, in order, and what is planned next."
      />

      <div className="mt-20 grid lg:mt-28 lg:grid-cols-12 lg:gap-10">
        <div aria-hidden className="hidden lg:col-span-4 lg:block">
          <div className="sticky top-[24vh]">
            <p className="label">Milestone</p>
            <p className="mt-3 flex items-end gap-4">
              <span
                data-journey="count"
                className="block font-display text-[clamp(8rem,15vw,15rem)] leading-[0.8] font-medium tracking-[-0.06em] text-accent-soft"
              >
                01
              </span>
              <span className="label pb-3">/ {total}</span>
            </p>
            <p data-journey="period" className="label mt-6 text-accent-soft">
              {isPlaceholder(first.period) ? "Date to add" : first.period}
            </p>
            <p data-journey="title" className="mt-2 max-w-xs font-display text-title">
              {first.title}
            </p>
          </div>
        </div>

        <ol data-journey="list" className="relative lg:col-span-8">
          <span aria-hidden className="absolute top-2 bottom-0 left-[0.3125rem] w-px bg-line md:left-[0.8125rem]">
            <span data-journey="spine" className="absolute inset-0 bg-linear-to-b from-accent to-accent-soft" />
          </span>
          {journey.map((milestone, i) => (
            <Milestone key={milestone.id} milestone={milestone} index={i} />
          ))}
        </ol>
      </div>
    </ChapterWrapper>
  );
}
