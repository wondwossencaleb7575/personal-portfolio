/**
 * Chapter 07 — Beyond the Screen.
 * `principles`: Caleb's own published words (Eagle Labs site).
 * `interests`: from Caleb's content brief.
 * `personalNote`: Caleb will add his personal philosophy later — it stays a
 * placeholder; beliefs are never invented.
 */
import { placeholder, type Editable } from "./site";

export const principles = [
  "Build with purpose.",
  "Solve real problems.",
  "Launch useful solutions.",
  "Keep improving.",
] as const;

export const themes = ["Curiosity", "Learning", "Building", "Problem-solving", "Long-term thinking", "Meaningful technology"] as const;

export const personalNote: Editable<string> = placeholder("Caleb's personal philosophy, in his own words (to be added later)");

/** Off-screen interests. */
export const interests = ["Guitar", "Keyboard"] as const;
