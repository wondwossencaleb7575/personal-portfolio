/**
 * Chapter 03 — The Journey, in chronological order (content brief).
 * Dates are exactly as Caleb gave them — month and year, no invented days.
 * `exactDate` marks a date still to be confirmed. `project` links a
 * milestone to an entry in ./projects (by slug). `planned` marks a step
 * that has not happened yet — shown as planned, never as done, and with no
 * date until Caleb confirms the schedule.
 */
import { placeholder, type Editable } from "./site";

export interface Milestone {
  id: string;
  /** Display marker, e.g. "May 2026". */
  period: Editable<string>;
  /** A more precise date still to be confirmed, if any. */
  exactDate?: Editable<string>;
  title: string;
  detail: string;
  project?: string;
  planned?: boolean;
}

export const journey: readonly Milestone[] = [
  {
    id: "beginning",
    period: "Grade 9",
    exactDate: placeholder("The exact year Caleb started (Grade 9)"),
    title: "The Beginning",
    detail:
      "Caleb started learning programming in Grade 9 — first steps with Python, HTML and CSS, then JavaScript. About three years of learning and building with them since.",
  },
  {
    id: "first-projects",
    period: "September 2025",
    title: "First Projects",
    detail: "Learning turned into building: the first projects made for real people and real problems.",
  },
  {
    id: "eagle-labs",
    period: "May 2026",
    title: "Eagle Labs",
    detail: "Eagle Labs begins — an independent brand for useful digital products and practical problem solving. Build. Solve. Launch.",
  },
  {
    id: "academy",
    period: "August 2026",
    title: "Eagle Labs Academy",
    detail:
      "The education direction of Eagle Labs: classes — including AI-related ones — and a learning platform in development. Through Eagle Labs Academy, Caleb has taught Python programming to six students, helping beginners develop their first programming skills.",
    project: "academy",
  },
  {
    id: "next-courses",
    period: "Planned",
    title: "Next Courses",
    detail:
      "Two courses are planned through Eagle Labs Academy: Python Programming and AI Prompt Engineering. Not started yet — dates will be announced once the schedule is confirmed.",
    planned: true,
  },
];
