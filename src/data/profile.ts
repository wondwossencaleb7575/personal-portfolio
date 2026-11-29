/**
 * Personal information.
 *
 * Sources: Caleb's published Eagle Labs site
 * (github.com/wondwossencaleb7575/Eagle-Labs-Portfolio) and facts stated in
 * the project briefs (e.g. "began learning programming in Grade 9").
 * Never add dates, numbers, clients or achievements Caleb has not provided —
 * use placeholder() from ./site instead.
 */
import type { Editable } from "./site";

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
  /** Caleb's own introduction (content brief), verbatim, in two paragraphs. */
  intro: [
    "I'm Caleb Wondwossen, a developer, founder, and creative technologist driven by curiosity and the desire to build meaningful things. My journey into technology began in Grade 9, when I started exploring programming.",
    "Since then, I've continued developing my skills in software development and exploring how technology can solve real-world problems. Through Eagle Labs, I'm working toward a bigger vision at the intersection of education, software, and artificial intelligence.",
  ],
  /** Supplied by Caleb (cropped to 4:5, metadata stripped). */
  portrait: {
    src: "/identity/caleb-wondwossen.webp",
    width: 1200,
    height: 1500,
    alt: "Portrait of Caleb Wondwossen outdoors, wearing sunglasses",
  } as Editable<{ src: string; width: number; height: number; alt: string }>,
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
