/**
 * Facts about Caleb and Eagle Labs.
 *
 * Every statement here is taken from Caleb's published Eagle Labs site
 * (github.com/wondwossencaleb7575/Eagle-Labs-Portfolio) or from the Phase 1
 * brief. Do not add dates, numbers, clients or achievements that Caleb has
 * not provided. Fields that are still unknown are `null` and render as
 * "to be added" states rather than invented content.
 */

export const profile = {
  name: "Caleb Wondwossen",
  firstName: "Caleb",
  roles: ["Developer", "Founder", "Creative Technologist"] as const,
  location: "Ethiopia",
  company: "Eagle Labs",
  philosophy: ["Build.", "Solve.", "Launch."] as const,
  signature: "Ideas → Code → Impact.",
  /** Original hero headline (Phase 2 brief direction), split into display lines. */
  headline: ["Building", "what comes", "next."] as const,
  summary:
    "A developer from Ethiopia. After two years learning Python, HTML and CSS, Caleb works as a full-stack web developer, scriptwriter, AI automation builder and problem solver for businesses.",
} as const;

export const identity = [
  {
    role: "Developer",
    detail: "Full-stack web apps, Python and automation.",
  },
  {
    role: "Founder",
    detail: "Eagle Labs — education, software and AI.",
  },
  {
    role: "Creative Technologist",
    detail: "Scriptwriting, interfaces and interactive work.",
  },
] as const;

export interface JourneyStep {
  title: string;
  detail: string;
  /** Caleb to supply. `null` renders as "Date to be added". */
  period: string | null;
}

/** Ordered milestones. No dates or outcomes are invented. */
export const journey: readonly JourneyStep[] = [
  { title: "Learning to code", detail: "Python, HTML and CSS — the foundation.", period: null },
  {
    title: "Building for the web",
    detail: "Full-stack websites and web apps for schools, small businesses and organizations.",
    period: null,
  },
  {
    title: "Founding Eagle Labs",
    detail: "An independent brand for useful digital products and practical problem solving.",
    period: null,
  },
  { title: "Teaching", detail: "In-person Beginner Python lessons.", period: null },
  { title: "Eagle Labs Academy", detail: "The education division, in development.", period: null },
];

export const arsenal = [
  { name: "Python", detail: "Scripts, automation and teaching." },
  { name: "Full-stack web development", detail: "Websites and web apps, from interface to database." },
  { name: "JavaScript & TypeScript", detail: "Interactive front ends and Node.js services." },
  { name: "AI integration", detail: "Bringing AI models into practical tools." },
  { name: "Automation", detail: "Taking over repetitive data processing and admin work." },
  { name: "Creative technology", detail: "Motion, 3D and interactive storytelling for the web." },
] as const;

export const vision = {
  statement:
    "Eagle Labs builds useful digital products and solves practical problems with technology, for schools, small businesses and organizations.",
  focus: [
    { name: "Education", detail: "Teaching people to build." },
    { name: "Software", detail: "Useful products for real problems." },
    { name: "AI", detail: "Practical intelligence in everyday tools." },
  ],
} as const;

/** Principles published on the Eagle Labs site. */
export const principles = [
  "Build with purpose.",
  "Solve real problems.",
  "Launch useful solutions.",
  "Keep improving.",
] as const;

export interface ContactChannel {
  label: string;
  value: string;
  href: string;
}

/** Channels as published on the Eagle Labs site. Confirm before launch. */
export const contact: readonly ContactChannel[] = [
  { label: "Email", value: "eaglelabs7575@gmail.com", href: "mailto:eaglelabs7575@gmail.com" },
  { label: "Telegram", value: "@yahweh_calu", href: "https://t.me/yahweh_calu" },
  { label: "Instagram", value: "@yahweh_calu", href: "https://www.instagram.com/yahweh_calu" },
  { label: "TikTok", value: "@yahweh_calu", href: "https://www.tiktok.com/@yahweh_calu" },
];
