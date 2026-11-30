import { Editable } from "@/components/content/Editable";
import type { Milestone as MilestoneData } from "@/data/journey";
import { getProject } from "@/data/projects";
import { isPlaceholder } from "@/data/site";

interface MilestoneProps {
  milestone: MilestoneData;
  index: number;
}

/**
 * One step of the journey. Carries its marker/title as data attributes so
 * the sticky counter (scene `journey`) can mirror whichever step is being
 * read. Links to the related project when there is one.
 */
export function Milestone({ milestone, index }: MilestoneProps) {
  const number = String(index + 1).padStart(2, "0");
  const project = milestone.project ? getProject(milestone.project) : undefined;
  const periodText = isPlaceholder(milestone.period) ? "Date to add" : milestone.period;

  return (
    <li
      data-journey="step"
      data-period={periodText}
      data-title={milestone.title}
      data-planned={milestone.planned || undefined}
      className="group relative grid gap-4 pb-20 pl-12 last:pb-0 md:pl-16 lg:pb-32"
    >
      <span
        aria-hidden
        // A planned step stays hollow (dashed border): it hasn't happened yet.
        className={`absolute top-2 left-[0.3125rem] size-2.75 -translate-x-1/2 rounded-full border border-accent-soft bg-bg transition-colors duration-500 md:left-[0.8125rem] ${
          milestone.planned ? "border-dashed" : "group-data-[active=true]:bg-accent-soft"
        }`}
      />
      <div data-journey-part className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
        <span className="font-display text-[clamp(3rem,9vw,4.5rem)] leading-none font-medium tracking-[-0.05em] text-accent-soft lg:hidden">
          {number}
        </span>
        <Editable value={milestone.period}>{(period) => <span className="label text-accent-soft">{period}</span>}</Editable>
        {milestone.exactDate && (
          <Editable value={milestone.exactDate}>{(date) => <span className="label">{date}</span>}</Editable>
        )}
      </div>
      {/* Only the large title dims while another step is being read; small text keeps full contrast. */}
      <h3 data-journey-part className="text-headline transition-opacity duration-700 lg:group-data-[active=false]:opacity-50">
        {milestone.title}
      </h3>
      <p data-journey-part className="max-w-xl text-lead text-muted">
        {milestone.detail}
      </p>
      {project && (
        <a
          data-journey-part
          href={`#project-${project.slug}`}
          className="label group/link inline-flex items-center gap-2 self-start text-text transition-colors hover:text-accent-soft"
        >
          See {project.title}
          <span aria-hidden className="transition-transform duration-500 ease-out-expo group-hover/link:translate-x-1">
            →
          </span>
        </a>
      )}
    </li>
  );
}
