/**
 * Chapter 05 — The Arsenal.
 *
 * Honest by construction: no levels, percentages or certifications. Each
 * capability is backed by the projects that use it (projects.ts → skills),
 * and the Arsenal draws that evidence as a matrix. A capability with no
 * project yet says so instead of pretending.
 */
import { placeholder, type Editable } from "./site";

export interface Skill {
  id: string;
  name: string;
  /** What it means in practice, in one line. */
  note: string;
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
      { id: "javascript", name: "JavaScript & TypeScript", note: "Interactive front ends and Node.js services." },
      { id: "fullstack", name: "Full-stack web development", note: "From the page a visitor sees to the database behind it." },
    ],
  },
  {
    id: "solve",
    verb: "Solve",
    title: "AI & automation",
    skills: [
      { id: "ai", name: "AI integration", note: "Bringing AI models into practical, everyday tools." },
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
    skills: [{ id: "teaching", name: "Teaching", note: "Helping beginners write their first real programs." }],
  },
];

export const allSkills = skillGroups.flatMap((group) => group.skills);

/** Shown at the end of the chapter. */
export const learningNow: Editable<string> = placeholder("What Caleb is learning right now");
