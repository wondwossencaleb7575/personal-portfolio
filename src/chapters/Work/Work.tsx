import { ChapterLabel, ChapterWrapper } from "@/components/layout/ChapterWrapper";
import { HorizontalTrack } from "@/components/motion/HorizontalTrack";
import { Button } from "@/components/ui/Button";
import { chapterHeadingId } from "@/data/navigation";
import { projects } from "@/data/projects";
import { ProjectPanel } from "./ProjectPanel";

/**
 * 04 — The Work. The representative HORIZONTAL sequence on desktop;
 * a natural vertical list on mobile, tablet and with reduced motion.
 */
export function Work() {
  const intro = (
    <header className="gutter mb-12 grid gap-6 pt-(--section-pad-y) md:grid-cols-12 md:items-end group-data-[mode=horizontal]:mb-8 group-data-[mode=horizontal]:pt-(--nav-height)">
      <ChapterLabel id="work" className="md:col-span-12" />
      <h2 id={chapterHeadingId("work")} className="text-display md:col-span-7 group-data-[mode=horizontal]:text-headline">
        Selected <span className="text-outline">work.</span>
      </h2>
      <p className="max-w-md text-muted md:col-span-5 md:justify-self-end">
        Products and projects from Caleb and Eagle Labs — built for schools, learners and businesses.
      </p>
    </header>
  );

  return (
    <ChapterWrapper id="work" layout="horizontal" className="pb-(--section-pad-y) lg:has-data-[mode=horizontal]:pb-0">
      <HorizontalTrack intro={intro} label="Selected projects">
        {projects.map((project, i) => (
          <ProjectPanel key={project.slug} project={project} index={i} />
        ))}
        <li data-track-item className="flex flex-col justify-center gap-6 border border-dashed border-line p-8">
          <p className="label text-accent-soft">More to come</p>
          <p className="font-display text-title">Full case studies are on the way.</p>
          <Button href="#connection" className="self-start">
            Start a conversation
          </Button>
        </li>
      </HorizontalTrack>
    </ChapterWrapper>
  );
}
