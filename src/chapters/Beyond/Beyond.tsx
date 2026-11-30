import { Editable } from "@/components/content/Editable";
import { ChapterLabel, ChapterWrapper } from "@/components/layout/ChapterWrapper";
import { interests, personalNote, principles, themes } from "@/data/beyond";
import { chapterHeadingId } from "@/data/navigation";
import { isPlaceholder, SHOW_PLACEHOLDERS } from "@/data/site";

/**
 * 07 — Beyond the Screen. The quiet chapter: more space, slower motion, no
 * pin. Caleb's published principles rise line by line; the threads that run
 * through his work surface one at a time; then what he plays off screen
 * (guitar, keyboard — his stated interests) and room for his own philosophy. Nothing is invented.
 */
export function Beyond() {
  return (
    <ChapterWrapper id="beyond" scene="beyond" className="overflow-clip" stageClassName="gutter relative isolate py-[8vh]">
      <div
        data-beyond="glow"
        aria-hidden
        className="pointer-events-none absolute top-1/4 left-1/2 -z-10 aspect-square w-[min(90vw,60rem)] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgb(117_181_255/0.09),transparent_65%)]"
      />

      <div className="grid gap-10 md:grid-cols-12">
        <ChapterLabel id="beyond" className="md:col-span-12" />
        <h2 id={chapterHeadingId("beyond")} className="label text-text md:col-span-3 md:pt-4">
          What drives the work
        </h2>
        <ol data-beyond="lines" className="md:col-span-9">
          {principles.map((line, i) => (
            <li key={line} data-beyond="line" className={`line-mask font-display text-display font-medium ${i % 2 === 1 ? "text-muted" : ""}`}>
              <span className="block">{line}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-32 grid gap-10 md:mt-48 md:grid-cols-12">
        <p className="label md:col-span-3">Threads</p>
        <ul data-beyond="themes" className="flex flex-wrap gap-x-8 gap-y-4 md:col-span-9">
          {themes.map((theme, i) => (
            <li key={theme} data-beyond="theme" className="flex items-baseline gap-3 font-display text-title text-text/90">
              <span className="label text-accent-soft">{String(i + 1).padStart(2, "0")}</span>
              {theme}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-32 grid gap-10 md:mt-48 md:grid-cols-12">
        <p className="label md:col-span-3">Off screen</p>
        <ul className="flex flex-wrap items-baseline gap-x-12 gap-y-4 md:col-span-9">
          {interests.map((interest) => (
            <li key={interest} className="font-display text-display font-medium text-text">
              {interest}
            </li>
          ))}
        </ul>
      </div>

      {/* "In his words" appears once Caleb adds his personal philosophy (data/beyond.ts). */}
      {(SHOW_PLACEHOLDERS || !isPlaceholder(personalNote)) && (
        <div className="mt-24 grid gap-6 md:grid-cols-12">
          <p className="label md:col-span-3">In his words</p>
          <div className="md:col-span-6">
            <Editable value={personalNote}>{(note) => <p className="text-lead text-text">{note}</p>}</Editable>
          </div>
        </div>
      )}
    </ChapterWrapper>
  );
}
