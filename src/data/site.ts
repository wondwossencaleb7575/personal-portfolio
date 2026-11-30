/**
 * Site-wide content switches and the placeholder system.
 *
 * Any content Caleb has not supplied yet is written as `placeholder("…")`
 * instead of being invented. While SHOW_PLACEHOLDERS is true, these render
 * as clearly marked "Add: …" chips so they are easy to find and replace;
 * when false (the public launch setting) every unfilled slot is hidden, or
 * replaced by honest public wording (e.g. "Screenshots coming soon").
 */
export const SHOW_PLACEHOLDERS = false;

export interface Placeholder {
  readonly placeholder: true;
  /** What Caleb should add here. */
  readonly hint: string;
}

/** A value that is either real content or a marked placeholder. */
export type Editable<T> = T | Placeholder;

export function placeholder(hint: string): Placeholder {
  return { placeholder: true, hint };
}

export function isPlaceholder(value: unknown): value is Placeholder {
  return typeof value === "object" && value !== null && (value as Placeholder).placeholder === true;
}
