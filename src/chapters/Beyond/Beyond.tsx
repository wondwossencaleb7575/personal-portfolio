import { ChapterLabel, ChapterWrapper } from "@/components/layout/ChapterWrapper";
import { chapterHeadingId } from "@/data/navigation";
import { principles } from "@/data/profile";

/**
 * 07 — Beyond the Screen. Phase 1 frames the published principles as an
 * editorial line reveal; ambitions and long-term direction arrive with
 * Caleb's own words in a later phase.
 */
export function Beyond() {
  return (
    <ChapterWrapper id="beyond" scene="beyond" stageClassName="gutter">
      <div className="grid gap-8 md:grid-cols-12">
        <ChapterLabel id="beyond" className="md:col-span-12" />
        <h2 id={chapterHeadingId("beyond")} className="label text-text md:col-span-3">
          What drives the work
        </h2>
        <ol data-beyond="lines" className="md:col-span-9">
          {principles.map((line, i) => (
            <li
              key={line}
              data-beyond="line"
              className={`line-mask font-display text-display font-medium ${i % 2 === 1 ? "text-muted" : ""}`}
            >
              <span className="block">{line}</span>
            </li>
          ))}
        </ol>
      </div>

      <p className="mt-20 max-w-xl text-muted md:mt-28 md:ml-[25%]">
        Ambitions, creative philosophy and the long-term direction — the longer story is being written.
      </p>
    </ChapterWrapper>
  );
}
