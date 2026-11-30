import { ChapterHeading } from "@/components/layout/ChapterHeading";
import { ChapterWrapper } from "@/components/layout/ChapterWrapper";
import { Reveal } from "@/components/motion/Reveal";
import { projects } from "@/data/projects";
import { experienceNote, learningNow, skillGroups } from "@/data/skills";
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
        aside={`${experienceNote} Each capability is shown alongside the projects that use it — practical, honest, and still growing.`}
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

      <Reveal className="mt-16 grid gap-4 border-t border-line pt-6 md:grid-cols-12 md:items-baseline">
        <div className="md:col-span-3">
          <p className="label">Learning now</p>
          <p className="mt-1 text-sm text-muted">In progress — not qualifications.</p>
        </div>
        <ul className="flex flex-wrap gap-x-10 gap-y-3 md:col-span-9">
          {learningNow.map((topic) => (
            <li key={topic} className="flex items-baseline gap-3 font-display text-title text-text">
              <span aria-hidden className="inline-block size-2 rounded-full border border-accent-soft" />
              {topic}
            </li>
          ))}
        </ul>
      </Reveal>
    </ChapterWrapper>
  );
}
