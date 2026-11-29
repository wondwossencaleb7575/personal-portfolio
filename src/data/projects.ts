/**
 * Selected work. Descriptions come from Caleb's published Eagle Labs site.
 * No statistics, clients, testimonials or outcomes are added — Phase 4
 * extends each entry with case-study content Caleb provides.
 */
export type ProjectStatus = "In progress" | "In development" | "Course";

export interface Project {
  slug: string;
  title: string;
  category: string;
  status: ProjectStatus;
  description: string;
  tags: readonly string[];
  /** Published URL. Leave undefined until the project is really live. */
  url?: string;
}

export const projects: readonly Project[] = [
  {
    slug: "exam-portal",
    title: "Eagle Labs Exam Portal",
    category: "Web app",
    status: "In progress",
    description:
      "Students sign in with the account their teacher gave them, open an assigned exam and start when ready. The exam timer runs on the server, so refreshing the page never adds time.",
    tags: ["Web app", "Exams", "Node.js"],
  },
  {
    slug: "academy",
    title: "Eagle Labs Academy",
    category: "Learning platform",
    status: "In development",
    description:
      "The platform for Eagle Labs' education division — courses, cohorts and enrolment in one place.",
    tags: ["Education", "Platform", "Full-stack"],
  },
  {
    slug: "haramaya-model-school",
    title: "Haramaya Model School",
    category: "School website",
    status: "In progress",
    description:
      "A website for Haramaya University Model School with home, about, academics, staff, news and contact pages.",
    tags: ["Website", "Education"],
  },
  {
    slug: "bethel-ordering-bot",
    title: "Bethel Ordering Bot",
    category: "Telegram bot script",
    status: "In progress",
    description:
      "A step-by-step ordering flow for Bethel Mini Shopping and Delivery: phone number, items, reference photo, budget and delivery location, then an order summary and price quotes.",
    tags: ["Scriptwriting", "Telegram", "Automation"],
  },
  {
    slug: "beginner-python",
    title: "Beginner Python",
    category: "Course",
    status: "Course",
    description:
      "In-person lessons where students write Python on their own laptops, starting with variables, data types and input. Eight sessions.",
    tags: ["Teaching", "Python"],
  },
];
