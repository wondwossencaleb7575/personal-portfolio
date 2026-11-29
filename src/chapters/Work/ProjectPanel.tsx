import type { Project } from "@/data/projects";

interface ProjectPanelProps {
  project: Project;
  index: number;
}

/**
 * One project in the Work sequence. An editorial panel rather than a card:
 * oversized index, an abstract light study (placeholder for Phase 4 media)
 * and the facts. `data-track-parallax` elements drift inside the panel while
 * the desktop track moves.
 */
export function ProjectPanel({ project, index }: ProjectPanelProps) {
  const number = String(index + 1).padStart(2, "0");
  // Each panel gets its own light angle from the same palette.
  const angle = 140 + index * 47;

  return (
    <li data-track-item>
      <article
        aria-labelledby={`project-${project.slug}`}
        className="flex h-full flex-col border border-line bg-surface/60 transition-colors duration-500 hover:border-line-strong"
      >
        <div className="relative aspect-16/10 overflow-hidden border-b border-line group-data-[mode=horizontal]:aspect-auto group-data-[mode=horizontal]:h-[28svh]">
          <div
            data-track-parallax
            aria-hidden
            className="absolute -inset-x-[15%] inset-y-0"
            style={{
              background: `linear-gradient(${angle}deg, var(--color-bg) 15%, var(--color-surface-raised) 45%, var(--color-glow) 75%, var(--color-accent-soft) 100%)`,
            }}
          />
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_right,var(--color-line)_1px,transparent_1px)] bg-size-[12.5%_100%]" />
          <span
            aria-hidden
            className="text-outline absolute right-4 -bottom-[0.18em] font-display text-[clamp(6rem,14vw,12rem)] leading-none font-medium tracking-[-0.06em] [-webkit-text-stroke-color:rgb(233_238_247/0.35)]"
          >
            {number}
          </span>
          <span className="label absolute top-4 left-4 rounded-full border border-line-strong bg-bg/70 px-3 py-1 text-text backdrop-blur-sm">
            {project.status}
          </span>
        </div>

        <div className="flex flex-1 flex-col gap-4 p-6 md:p-8">
          <p className="label">
            <span className="text-accent-soft">04.{number}</span> — {project.category}
          </p>
          <h3 id={`project-${project.slug}`} className="text-title">
            {project.title}
          </h3>
          <p className="text-muted">{project.description}</p>
          <ul className="mt-auto flex flex-wrap gap-2 pt-4" aria-label="Tags">
            {project.tags.map((tag) => (
              <li key={tag} className="label rounded-full border border-line px-3 py-1">
                {tag}
              </li>
            ))}
          </ul>
          {project.url && (
            <a href={project.url} className="label text-accent-soft hover:text-text" target="_blank" rel="noreferrer">
              Visit project ↗
            </a>
          )}
        </div>
      </article>
    </li>
  );
}
