/**
 * Chapter 03 — The Journey. Milestones in story order.
 *
 * Only "Grade 9" is a confirmed time marker. Every other `period` is a
 * placeholder for Caleb to fill — and he should confirm the order too.
 * `project` links a milestone to an entry in ./projects (by slug).
 */
import { placeholder, type Editable } from "./site";

export interface Milestone {
  id: string;
  /** Short display marker, e.g. "Grade 9". */
  period: Editable<string>;
  title: string;
  detail: string;
  project?: string;
}

export const journey: readonly Milestone[] = [
  {
    id: "first-code",
    period: "Grade 9",
    title: "First lines of code",
    detail: "Caleb began learning to program in Grade 9, starting with Python, HTML and CSS.",
  },
  {
    id: "full-stack",
    period: placeholder("When full-stack work began"),
    title: "Building for the web",
    detail: "From pages to full-stack web apps: websites and tools for schools, small businesses and organizations.",
  },
  {
    id: "eagle-labs",
    period: placeholder("When Eagle Labs was founded"),
    title: "Founding Eagle Labs",
    detail: "An independent brand for useful digital products and practical problem solving — Build. Solve. Launch.",
  },
  {
    id: "hums",
    period: placeholder("When the HUMS projects started"),
    title: "Software for a school",
    detail: "A website and an online examination portal for Haramaya University Model School (HUMS).",
    project: "exam-portal",
  },
  {
    id: "teaching",
    period: placeholder("When the Python lessons ran"),
    title: "Teaching others to build",
    detail: "In-person Beginner Python lessons: eight sessions, with students writing code on their own laptops.",
    project: "beginner-python",
  },
  {
    id: "academy",
    period: "Now",
    title: "Eagle Labs Academy",
    detail: "An education platform for the Eagle Labs Academy vision — courses, learning and certificates in one place.",
    project: "academy",
  },
];
