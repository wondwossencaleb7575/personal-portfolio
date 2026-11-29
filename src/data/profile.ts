/**
 * Personal information.
 *
 * Sources: Caleb's published Eagle Labs site
 * (github.com/wondwossencaleb7575/Eagle-Labs-Portfolio) and facts stated in
 * the project briefs (e.g. "began learning programming in Grade 9").
 * Never add dates, numbers, clients or achievements Caleb has not provided —
 * use placeholder() from ./site instead.
 */
import { placeholder, type Editable } from "./site";

export const profile = {
  name: "Caleb Wondwossen",
  firstName: "Caleb",
  roles: ["Developer", "Founder", "Creative Technologist"] as const,
  location: "Ethiopia",
  company: "Eagle Labs",
  philosophy: ["Build.", "Solve.", "Launch."] as const,
  signature: "Ideas → Code → Impact.",
  /** Hero headline (Phase 2), split into display lines. */
  headline: ["Building", "what comes", "next."] as const,
  summary:
    "A developer from Ethiopia. After two years learning Python, HTML and CSS, Caleb works as a full-stack web developer, scriptwriter, AI automation builder and problem solver for businesses.",
} as const;

/** Chapter 02 — The Identity. */
export const identityContent = {
  headline: ["Turning ideas", "into digital", "experiences."] as const,
  intro: [
    "Caleb is a developer from Ethiopia who began learning to program in Grade 9 — starting with Python, HTML and CSS.",
    "Today he builds full-stack websites and web apps, writes automation and bot scripts, and brings AI into practical tools — for schools, small businesses and organizations, under his own brand, Eagle Labs.",
  ],
  story: placeholder("A short personal story in Caleb's own words — what got him into building") as Editable<string>,
  portrait: placeholder("Portrait photo of Caleb (4:5, at least 1200px tall)") as Editable<{ src: string; alt: string }>,
  /** Where technology, creativity and problem-solving meet. */
  intersection: [
    { name: "Technology", line: "Python, full-stack web and AI tools — the means of building." },
    { name: "Creativity", line: "Interfaces, motion and scriptwriting — how the work is felt." },
    { name: "Problem-solving", line: "A real need first: a school, a shop, a classroom." },
  ],
  facts: [
    { label: "Based in", value: "Ethiopia" },
    { label: "Started programming", value: "Grade 9" },
    { label: "Founder of", value: "Eagle Labs" },
    { label: "Works across", value: "Software · AI · Education" },
  ],
} as const;
