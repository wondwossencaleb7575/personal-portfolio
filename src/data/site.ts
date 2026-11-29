/**
 * Site-wide content switches and the placeholder system.
 *
 * Any content Caleb has not supplied yet is written as `placeholder("…")`
 * instead of being invented. While SHOW_PLACEHOLDERS is true, these render
 * as clearly marked "Add: …" chips so they are easy to find and replace;
 * set it to false to hide every unfilled slot before launch.
 */
export const SHOW_PLACEHOLDERS = true;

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

/** Keeps real values; keeps placeholders only while they are shown. */
export function visibleItems<T>(items: readonly Editable<T>[]): Editable<T>[] {
  return items.filter((item) => SHOW_PLACEHOLDERS || !isPlaceholder(item));
}
