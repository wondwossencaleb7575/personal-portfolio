import { ChapterLabel, ChapterWrapper } from "@/components/layout/ChapterWrapper";
import { Reveal } from "@/components/motion/Reveal";
import { chapterHeadingId } from "@/data/navigation";
import { profile, vision } from "@/data/profile";

const depths = [0.6, 1.2, 0.9];
const indents = ["md:pl-0", "md:pl-[18%]", "md:pl-[36%]"];

/**
 * 06 — The Vision. Eagle Labs, its three focus areas and its philosophy,
 * with the philosophy words drifting at different depths (parallax).
 */
export function Vision() {
  return (
    <ChapterWrapper id="vision" scene="vision" className="overflow-clip" stageClassName="gutter relative isolate">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-1/3 -z-10 h-[70vh] bg-[radial-gradient(50%_50%_at_50%_50%,var(--color-glow-faint),transparent_70%)]"
      />

      <header className="grid gap-8 md:grid-cols-12">
        <ChapterLabel id="vision" className="md:col-span-12" />
        <h2 id={chapterHeadingId("vision")} className="text-headline md:col-span-5">
          {profile.company}
        </h2>
        <p className="text-lead text-muted md:col-span-6 md:col-start-7">{vision.statement}</p>
      </header>

      <p className="my-20 font-display text-mega font-medium md:my-28">
        <span className="sr-only">{profile.philosophy.join(" ")}</span>
        {profile.philosophy.map((word, i) => (
          <span
            key={word}
            aria-hidden
            data-vision="word"
            data-depth={depths[i]}
            className={`block ${indents[i]} ${i === 1 ? "text-accent" : i === 2 ? "text-outline" : ""}`}
          >
            {word}
          </span>
        ))}
      </p>

      <Reveal
        as="ul"
        variant="stagger"
        className="grid divide-y divide-line border border-line md:grid-cols-3 md:divide-x md:divide-y-0"
      >
        {vision.focus.map((area, i) => (
          <li key={area.name} className="flex flex-col gap-10 p-6 md:p-8">
            <span className="label text-accent-soft">06.{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h3 className="text-title">{area.name}</h3>
              <p className="mt-2 text-muted">{area.detail}</p>
            </div>
          </li>
        ))}
      </Reveal>
    </ChapterWrapper>
  );
}
