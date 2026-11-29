import { ChapterHeading } from "@/components/layout/ChapterHeading";
import { ChapterWrapper } from "@/components/layout/ChapterWrapper";
import { HorizontalTrack } from "@/components/motion/HorizontalTrack";
import { Button } from "@/components/ui/Button";
import { projects } from "@/data/projects";
import { ProjectPanel } from "./ProjectPanel";

/**
 * 04 — The Work, the centrepiece. Desktop: a pinned horizontal showcase —
 * each project wipes open as it arrives, a live counter names the one in
 * focus, and every project opens into a detailed view. Phones and tablets:
 * the same spreads in a natural vertical flow. Content: data/projects.ts.
 */
export function Work() {
  const total = String(projects.length).padStart(2, "0");

  const intro = (
    <div className="gutter mb-12 grid gap-6 pt-(--section-pad-y) group-data-[mode=horizontal]:mb-8 group-data-[mode=horizontal]:pt-(--nav-height)">
      <ChapterHeading
        id="work"
        size="display"
        className="group-data-[mode=horizontal]:[&_h2]:text-headline"
        lines={["Selected", ["work.", "outline"]]}
        aside={
          <>
            <p>Software Caleb has built for schools, learners and businesses — shown with the screenshots he has published.</p>
            <p aria-hidden className="label mt-6 hidden text-text group-data-[mode=horizontal]:block">
              <span data-counter-index className="text-accent-soft tabular-nums">
                01
              </span>{" "}
              / {total} — <span data-counter-title>{projects[0].title}</span>
            </p>
          </>
        }
      />
    </div>
  );

  return (
    <ChapterWrapper id="work" layout="horizontal" className="pb-(--section-pad-y) lg:has-data-[mode=horizontal]:pb-0">
      <HorizontalTrack intro={intro} label="Selected projects">
        {projects.map((project, i) => (
          <ProjectPanel key={project.slug} project={project} index={i} total={projects.length} />
        ))}
        <li data-track-item data-track-title="More to come" className="flex flex-col justify-center gap-6 border border-dashed border-line p-8">
          <p className="label text-accent-soft">More to come</p>
          <p className="max-w-sm font-display text-title">New projects join this list as they launch.</p>
          <Button href="#connection" className="self-start">
            Start a conversation
          </Button>
        </li>
      </HorizontalTrack>
    </ChapterWrapper>
  );
}
