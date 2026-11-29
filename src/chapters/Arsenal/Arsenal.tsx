import { Editable } from "@/components/content/Editable";
import { ChapterHeading } from "@/components/layout/ChapterHeading";
import { ChapterWrapper } from "@/components/layout/ChapterWrapper";
import { Reveal } from "@/components/motion/Reveal";
import { projects } from "@/data/projects";
import { learningNow, skillGroups } from "@/data/skills";
import { SkillMatrix } from "./SkillMatrix";

/**
 * 05 — The Arsenal. No bars, no percentages. Capabilities are grouped by
 * the Eagle Labs verbs (Build / Solve / Create / Share) and backed by
 * evidence: the matrix shows which project uses what.
 */
export function Arsenal() {
  return (
    <ChapterWrapper id="arsenal" className="gutter">
      <ChapterHeading
        id="arsenal"
        lines={["Tools of", ["the craft.", "outline"]]}
        aside="What Caleb works with — each capability shown alongside the projects that use it. Practical, honest, and still growing."
      />

      <Reveal as="div" variant="stagger" className="mt-20 grid gap-px border border-line bg-line md:grid-cols-2 lg:mt-28 lg:grid-cols-4">
        {skillGroups.map((group) => (
          <section key={group.id} aria-labelledby={`skills-${group.id}`} className="group flex flex-col gap-8 bg-bg p-6 md:p-8">
            <div>
              <p className="font-display text-headline text-outline transition-colors duration-700 group-hover:text-accent-soft group-hover:[-webkit-text-stroke-color:transparent]">
                {group.verb}
              </p>
              <h3 id={`skills-${group.id}`} className="label mt-3 text-text">
                {group.title}
              </h3>
            </div>
            <ul className="mt-auto grid gap-5">
              {group.skills.map((skill) => (
                <li key={skill.id} className="border-t border-line pt-4">
                  <p className="font-display text-lg text-text">{skill.name}</p>
                  <p className="mt-1 text-sm text-muted">{skill.note}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </Reveal>

      <Reveal className="mt-24 lg:mt-32">
        <SkillMatrix groups={skillGroups} projects={projects} />
      </Reveal>

      <Reveal className="mt-16 flex flex-col gap-3 border-t border-line pt-6 md:flex-row md:items-baseline md:gap-10">
        <p className="label shrink-0">Learning now</p>
        <Editable value={learningNow}>{(text) => <p className="text-lead text-text">{text}</p>}</Editable>
      </Reveal>
    </ChapterWrapper>
  );
}
