import { ProjectDetails } from "@/components/content/ProjectDetails";
import type { Project } from "@/data/projects";
import { ProjectDetailsContent } from "./ProjectDetailsContent";
import { ProjectMedia } from "./ProjectMedia";

interface ProjectPanelProps {
  project: Project;
  index: number;
  total: number;
}

/**
 * One project, presented as a full editorial spread rather than a card:
 * the cover wipes open as it slides in, the facts sit in two columns
 * beneath it, and "View details" opens the full project view.
 * `id="project-<slug>"` makes every project linkable (Journey, Vision).
 */
export function ProjectPanel({ project, index, total }: ProjectPanelProps) {
  const number = String(index + 1).padStart(2, "0");

  return (
    <li data-track-item data-track-title={project.title} className="group/project">
      <article
        id={`project-${project.slug}`}
        tabIndex={-1}
        aria-labelledby={`project-${project.slug}-title`}
        className="flex h-full flex-col border border-line bg-bg transition-colors duration-500 hover:border-line-strong lg:transition-[transform,border-color] lg:duration-700 lg:ease-out-expo lg:group-data-[current=false]/project:scale-[0.97]"
      >
        <ProjectMedia
          project={project}
          index={index}
          sizes="(min-width: 1024px) 60vw, (min-width: 768px) 45vw, 92vw"
          // Off-centre projects recede by dimming the cover only — text keeps full contrast.
          className="aspect-16/10 border-b border-line transition-opacity duration-700 group-data-[mode=horizontal]:aspect-auto group-data-[mode=horizontal]:h-[32svh] [@media(max-height:820px)]:group-data-[mode=horizontal]:h-[25svh] [@media(max-height:760px)]:group-data-[mode=horizontal]:h-[21svh] lg:group-data-[current=false]/project:opacity-45"
        />

        <div className="grid flex-1 gap-6 p-6 md:p-8 lg:grid-cols-12 lg:gap-8 group-data-[mode=horizontal]:gap-5 group-data-[mode=horizontal]:p-6">
          <div className="flex flex-col gap-3 lg:col-span-5">
            <p className="label">
              <span className="text-accent-soft tabular-nums">
                {number} / {String(total).padStart(2, "0")}
              </span>{" "}
              — {project.category}
            </p>
            <h3 id={`project-${project.slug}-title`} className="text-title">
              {project.title}
            </h3>
            {project.engagement && (
              <p className="label text-accent-soft">
                {project.engagement.kind} · Role: {project.engagement.role}
              </p>
            )}
            <p className="label mt-auto text-text">
              <span aria-hidden className="mr-2 inline-block size-1.5 rounded-full bg-accent-soft align-middle" />
              {project.status}
            </p>
          </div>
          <div className="flex flex-col gap-5 lg:col-span-7">
            <p className="text-muted">{project.summary}</p>
            {project.stack.length > 0 ? (
              <ul className="flex flex-wrap gap-2" aria-label="Technologies">
                {project.stack.map((tech) => (
                  <li key={tech} className="label rounded-full border border-line px-3 py-1">
                    {tech}
                  </li>
                ))}
              </ul>
            ) : (
              project.engagement && (
                <ul className="flex flex-wrap gap-2" aria-label="How it is built">
                  {project.engagement.notes.map((note) => (
                    <li key={note} className="label rounded-full border border-line px-3 py-1">
                      {note}
                    </li>
                  ))}
                </ul>
              )
            )}
            <div className="mt-auto">
              <ProjectDetails slug={project.slug} title={project.title}>
                <ProjectDetailsContent project={project} />
              </ProjectDetails>
            </div>
          </div>
        </div>
      </article>
    </li>
  );
}
