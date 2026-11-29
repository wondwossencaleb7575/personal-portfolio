/**
 * Chapter 07 — Beyond the Screen.
 * `principles` are Caleb's own published words (Eagle Labs site).
 * `themes` are the threads the brief names; their text stays a placeholder
 * until Caleb writes it — beliefs and hobbies are never invented.
 */
import { placeholder, type Editable } from "./site";

export const principles = [
  "Build with purpose.",
  "Solve real problems.",
  "Launch useful solutions.",
  "Keep improving.",
] as const;

export const themes = ["Curiosity", "Learning", "Building", "Problem-solving", "Long-term thinking", "Meaningful technology"] as const;

export const personalNote: Editable<string> = placeholder(
  "A few sentences in Caleb's own words: what he cares about beyond the code",
);

export const interests: readonly Editable<string>[] = [placeholder("Interests outside of work (optional)")];
