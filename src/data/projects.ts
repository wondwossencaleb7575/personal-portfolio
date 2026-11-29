/**
 * Chapter 04 — The Work.
 *
 * Verified sources only:
 * - Descriptions and images: Caleb's published Eagle Labs site
 *   (images extracted from it into public/work/<slug>/).
 * - Technologies and features: each project's own repository README /
 *   package.json (Exam-portal, eagle-labs-academy).
 * - "Developed for HUMS": stated by Caleb in the Phase 3 brief.
 * - Repository links: confirmed public by Caleb (content brief).
 * No statistics, clients, testimonials, outcomes or URLs are invented.
 */
import { placeholder, type Editable } from "./site";

export type ProjectStatus = "In progress" | "In development" | "Course" | "Built";

export interface ProjectImage {
  src: string;
  width: number;
  height: number;
  alt: string;
}

export interface ProjectLink {
  label: string;
  href: string;
}

export interface Project {
  slug: string;
  title: string;
  category: string;
  status: ProjectStatus;
  /** One or two sentences for the showcase. */
  summary: string;
  /** Who it is for / context, when verified. */
  context?: string;
  /** Verified capabilities, shown in the detail view. */
  features: readonly string[];
  /** Verified technologies only. Empty means "not yet confirmed". */
  stack: readonly string[];
  /** Skill ids (./skills) this project demonstrates — drives the Arsenal matrix. */
  skills: readonly string[];
  /** Real images Caleb has published, or a placeholder for one. */
  images: readonly Editable<ProjectImage>[];
  links: readonly ProjectLink[];
  /** Accent hue for the project's visual identity (from the palette family). */
  tone: "blue" | "ice" | "navy";
}

export const projects: readonly Project[] = [
  {
    slug: "exam-portal",
    title: "Eagle Labs Exam Portal",
    category: "School examination platform",
    status: "In progress",
    summary:
      "An online examination portal developed for HUMS. Students sign in with the account their teacher gave them, open an assigned exam and start when ready — the timer runs on the server, so refreshing never adds time.",
    context: "Developed for Haramaya University Model School (HUMS).",
    features: [
      "Teacher and student accounts, organised by class",
      "Question bank with mathematical notation (LaTeX)",
      "Timed exams enforced by the server, with autosave",
      "Automatic and manual grading, results and analytics",
      "Audit log and backups",
    ],
    stack: ["Node.js", "Express", "PostgreSQL (Supabase)", "KaTeX"],
    skills: ["fullstack", "javascript"],
    images: [{ src: "/work/exam-portal/1.webp", width: 1100, height: 534, alt: "Sign-in page of the Math Exam Portal" }],
    links: [{ label: "Source on GitHub", href: "https://github.com/wondwossencaleb7575/Exam-portal" }],
    tone: "blue",
  },
  {
    slug: "academy",
    title: "Eagle Labs Academy",
    category: "Education platform",
    status: "In development",
    summary:
      "The platform for the Eagle Labs Academy vision: a public course catalogue and enrolment, plus a learning area with lessons, progress, assignments and certificates.",
    context: "The education direction of Eagle Labs. Not live yet — screenshots will follow once it launches.",
    features: [
      "Database-driven course catalogue and enrolment applications",
      "Student, instructor and administration areas",
      "Modules and lessons with progress tracking, assignments and grading",
      "An in-browser Python playground",
      "Certificates with public verification",
      "English and Amharic",
    ],
    stack: ["Node.js", "Express", "EJS", "PostgreSQL (Supabase)"],
    skills: ["fullstack", "javascript", "python", "teaching"],
    images: [placeholder("Academy screenshots — supplied once the platform is live")],
    links: [{ label: "Source on GitHub", href: "https://github.com/wondwossencaleb7575/eagle-labs-academy" }],
    tone: "ice",
  },
  {
    slug: "hums-website",
    title: "Haramaya Model School Website",
    category: "School website",
    status: "In progress",
    summary:
      "A website for Haramaya University Model School with home, about, academics, staff, news and contact pages.",
    context: "Built for Haramaya University Model School (HUMS).",
    features: ["Home, about, academics, staff, news and contact pages", "Responsive layout for phones and desktops"],
    stack: ["HTML", "CSS", "JavaScript"],
    skills: ["fullstack", "javascript", "creative"],
    images: [
      { src: "/work/hums-website/1.webp", width: 1100, height: 529, alt: "HUMS website home page: Excellence in Education" },
      { src: "/work/hums-website/2.webp", width: 1100, height: 529, alt: "HUMS website school community gallery" },
      { src: "/work/hums-website/3.webp", width: 1100, height: 529, alt: "HUMS website news cards" },
      { src: "/work/hums-website/4.webp", width: 1100, height: 529, alt: "HUMS website core programs section" },
    ],
    links: [],
    tone: "navy",
  },
  {
    slug: "bethel-bot",
    title: "Bethel Ordering Bot",
    category: "Telegram bot script",
    status: "In progress",
    summary:
      "A step-by-step Telegram ordering flow for Bethel Mini Shopping and Delivery: items, reference photo, budget and delivery location, then an order summary and price quotes.",
    context: "Written for Bethel Mini Shopping and Delivery.",
    features: [
      "Guided ordering: phone number, items, reference photo, special instructions, budget and location",
      "Order summary and price quotes",
      "Orders can be cancelled within 15 minutes",
      "Asks for feedback after delivery",
    ],
    stack: ["Telegram"],
    skills: ["automation", "scriptwriting"],
    images: [
      { src: "/work/bethel-bot/1.webp", width: 530, height: 555, alt: "Bethel bot welcome message in Telegram" },
      { src: "/work/bethel-bot/2.webp", width: 530, height: 555, alt: "Bethel bot asking for budget and delivery location" },
      { src: "/work/bethel-bot/3.webp", width: 530, height: 555, alt: "Bethel bot order summary and price quote" },
    ],
    links: [],
    tone: "blue",
  },
  {
    slug: "beginner-python",
    title: "Beginner Python",
    category: "Course",
    status: "Course",
    summary:
      "In-person lessons where students write Python on their own laptops, starting with variables, data types and input. Eight sessions.",
    features: ["Eight in-person sessions", "Students code on their own laptops from the first lesson"],
    stack: ["Python"],
    skills: ["python", "teaching"],
    images: [{ src: "/work/beginner-python/1.webp", width: 1100, height: 825, alt: "Python code on a laptop screen in a dark room" }],
    links: [],
    tone: "navy",
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
