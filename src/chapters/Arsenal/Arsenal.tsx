import { ChapterLabel, ChapterWrapper } from "@/components/layout/ChapterWrapper";
import { Reveal } from "@/components/motion/Reveal";
import { chapterHeadingId } from "@/data/navigation";
import { arsenal } from "@/data/profile";

/**
 * 05 — The Arsenal. An editorial index of capabilities — typographic rows
 * that respond to hover/focus instead of a grid of skill cards.
 */
export function Arsenal() {
  return (
    <ChapterWrapper id="arsenal" className="gutter">
      <header className="grid gap-8 md:grid-cols-12">
        <ChapterLabel id="arsenal" className="md:col-span-12" />
        <h2 id={chapterHeadingId("arsenal")} className="text-display md:col-span-8">
          Tools of <span className="text-outline">the craft.</span>
        </h2>
        <p className="max-w-md self-end text-muted md:col-span-4">
          The disciplines Caleb works across, from first script to shipped product.
        </p>
      </header>

      <Reveal as="ul" variant="stagger" className="mt-16 border-b border-line md:mt-24">
        {arsenal.map((skill, i) => (
          <li
            key={skill.name}
            className="group grid gap-2 border-t border-line py-6 transition-colors duration-500 hover:bg-surface/50 md:grid-cols-12 md:items-baseline md:gap-6 md:py-8"
          >
            <span className="label tabular-nums transition-colors duration-500 group-hover:text-accent-soft md:col-span-1">
              05.{String(i + 1).padStart(2, "0")}
            </span>
            <h3 className="text-headline transition-transform duration-700 ease-out-expo group-hover:translate-x-3 md:col-span-7">
              {skill.name}
            </h3>
            <p className="text-muted md:col-span-4 md:text-right">{skill.detail}</p>
          </li>
        ))}
      </Reveal>
    </ChapterWrapper>
  );
}
