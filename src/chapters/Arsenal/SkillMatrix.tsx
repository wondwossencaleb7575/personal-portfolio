import { PlaceholderChip } from "@/components/content/Editable";
import type { Project } from "@/data/projects";
import type { SkillGroup } from "@/data/skills";

interface SkillMatrixProps {
  groups: readonly SkillGroup[];
  projects: readonly Project[];
}

/**
 * Evidence, not self-ratings: a table of capabilities × projects, with a
 * mark wherever a project uses a capability (from projects.ts → skills).
 * Hovering or focusing a row lights its marks (CSS only). On phones the
 * same data becomes a list of project chips per capability — no sideways
 * scrolling.
 */
export function SkillMatrix({ groups, projects: allProjects }: SkillMatrixProps) {
  // A project with no confirmed skills yet (e.g. client work in development) gets no empty column.
  const projects = allProjects.filter((p) => p.skills.length > 0);
  const rows = groups.flatMap((group) => group.skills.map((skill) => ({ ...skill, verb: group.verb })));
  const usedBy = (skillId: string) => projects.filter((p) => p.skills.includes(skillId));
  const unshown = rows.filter((row) => usedBy(row.id).length === 0 && !row.evidence).map((row) => row.name);

  return (
    <div>
      <div className="mb-8 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <h3 className="font-display text-title">Where each skill shows up</h3>
        <p className="label">Marks show use in a project — not a rating</p>
      </div>

      {/* Tablet & desktop: the matrix */}
      <table className="hidden w-full table-fixed border-collapse text-left md:table">
        <caption className="sr-only">Capabilities and the projects that use them</caption>
        <thead>
          <tr className="border-b border-line-strong">
            <th scope="col" className="label w-[30%] pb-4 font-normal">
              Capability
            </th>
            {projects.map((project) => (
              <th key={project.slug} scope="col" className="label pb-4 text-center align-bottom font-normal">
                <a href={`#project-${project.slug}`} className="hover:text-text">
                  {project.title.replace("Eagle Labs ", "")}
                </a>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const users = usedBy(row.id);
            return (
              <tr key={row.id} tabIndex={0} className="group border-b border-line outline-none transition-colors hover:bg-surface/60 focus-visible:bg-surface/60">
                <th scope="row" className="py-4 pr-4 font-normal">
                  <span className="label mr-3 text-accent-soft">{row.verb}</span>
                  <span className="text-text">{row.name}</span>
                  {users.length === 0 && <span className="sr-only"> (not yet shown in a listed project)</span>}
                </th>
                {users.length === 0 && row.evidence ? (
                  <td colSpan={projects.length} className="py-4 text-center text-sm text-muted italic">
                    {row.evidence}
                  </td>
                ) : null}
                {(users.length > 0 || !row.evidence) && projects.map((project) => {
                  const used = project.skills.includes(row.id);
                  return (
                    <td key={project.slug} className="py-4 text-center">
                      {used ? (
                        <span className="inline-block size-2.5 rounded-full bg-accent-soft/60 transition-[transform,background-color] duration-300 group-hover:scale-125 group-hover:bg-accent-soft group-focus-visible:bg-accent-soft">
                          <span className="sr-only">Used</span>
                        </span>
                      ) : (
                        <span aria-hidden className="inline-block h-px w-3 bg-line-strong" />
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Phones: one list per capability */}
      <ul className="grid gap-5 md:hidden">
        {rows.map((row) => {
          const users = usedBy(row.id);
          return (
            <li key={row.id} className="border-t border-line pt-4">
              <p>
                <span className="label mr-3 text-accent-soft">{row.verb}</span>
                <span className="text-text">{row.name}</span>
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {users.length === 0 && row.evidence ? (
                  <li className="text-sm text-muted italic">{row.evidence}</li>
                ) : users.length > 0 ? (
                  users.map((project) => (
                    <li key={project.slug}>
                      <a href={`#project-${project.slug}`} className="label rounded-full border border-line px-3 py-1 hover:text-text">
                        {project.title.replace("Eagle Labs ", "")}
                      </a>
                    </li>
                  ))
                ) : (
                  <li>
                    <PlaceholderChip hint="A project that shows this" />
                  </li>
                )}
              </ul>
            </li>
          );
        })}
      </ul>
      {unshown.length > 0 && (
        <p className="label mt-6 hidden md:block">
          {unshown.join(", ")}: no listed project yet — marks appear here as soon as one is published.
        </p>
      )}
    </div>
  );
}
