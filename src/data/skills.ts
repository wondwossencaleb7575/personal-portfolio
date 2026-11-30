/**
 * Chapter 05 — The Arsenal.
 *
 * Honest by construction: no levels, percentages or certifications. Each
 * capability is backed by the projects that use it (projects.ts → skills),
 * and the Arsenal draws that evidence as a matrix. A capability with no
 * project yet says so instead of pretending.
 */

export interface Skill {
  id: string;
  name: string;
  /** What it means in practice, in one line. */
  note: string;
  /** Shown instead of project marks when no listed project uses the skill yet. */
  evidence?: string;
}

export interface SkillGroup {
  id: string;
  /** Maps onto the Eagle Labs philosophy. */
  verb: "Build" | "Solve" | "Create" | "Share";
  title: string;
  skills: readonly Skill[];
}

export const skillGroups: readonly SkillGroup[] = [
  {
    id: "build",
    verb: "Build",
    title: "Languages & the web",
    skills: [
      { id: "python", name: "Python", note: "The first language — scripts, teaching and the Academy's playground." },
      { id: "html-css", name: "HTML & CSS", note: "Where it started — page structure, layout and responsive design." },
      { id: "javascript", name: "JavaScript & TypeScript", note: "Interactive front ends and Node.js services." },
      { id: "fullstack", name: "Full-stack web development", note: "From the page a visitor sees to the database behind it." },
    ],
  },
  {
    id: "solve",
    verb: "Solve",
    title: "AI & automation",
    skills: [
      {
        id: "ai",
        name: "AI integration",
        note: "Bringing AI into practical work — today in the classroom, with Claude as a teaching tool.",
        evidence: "Applied in teaching at Eagle Labs Academy — no standalone AI project yet",
      },
      { id: "automation", name: "Automation", note: "Scripts and bots that take over repetitive work." },
    ],
  },
  {
    id: "create",
    verb: "Create",
    title: "Creative technology",
    skills: [
      { id: "creative", name: "Interfaces & motion", note: "Design, layout and movement that make software feel considered." },
      { id: "scriptwriting", name: "Scriptwriting", note: "Conversation flows and scripts — for bots and for people." },
    ],
  },
  {
    id: "share",
    verb: "Share",
    title: "Teaching",
    skills: [
      {
        id: "teaching",
        name: "Teaching",
        note: "Taught Python to six students through Eagle Labs Academy — helping beginners write their first real programs.",
      },
    ],
  },
];

/**
 * How long Caleb has been learning and building with these (update brief).
 * Self-directed — not a qualification, a percentage or employment.
 */
export const experienceNote = "About three years of learning and building with HTML, CSS, JavaScript and Python.";

/** Current learning interests (content brief) — in progress, not qualifications. */
export const learningNow = ["AI Engineering", "Prompt Engineering"] as const;
