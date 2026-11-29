/**
 * The eight chapters of the portfolio, in story order.
 * Navigation, the menu overlay, the progress indicator and every
 * ChapterWrapper read from this list, so adding or renaming a chapter
 * happens here only.
 */
export type ChapterId =
  | "arrival"
  | "identity"
  | "journey"
  | "work"
  | "arsenal"
  | "vision"
  | "beyond"
  | "connection";

export interface Chapter {
  id: ChapterId;
  /** Two-digit display index, e.g. "01". */
  index: string;
  /** Full chapter title used in the menu. */
  title: string;
  /** Short label used in compact UI (nav indicator). */
  short: string;
}

export const chapters: readonly Chapter[] = [
  { id: "arrival", index: "01", title: "The Arrival", short: "Arrival" },
  { id: "identity", index: "02", title: "The Identity", short: "Identity" },
  { id: "journey", index: "03", title: "The Journey", short: "Journey" },
  { id: "work", index: "04", title: "The Work", short: "Work" },
  { id: "arsenal", index: "05", title: "The Arsenal", short: "Arsenal" },
  { id: "vision", index: "06", title: "The Vision", short: "Vision" },
  { id: "beyond", index: "07", title: "Beyond the Screen", short: "Beyond" },
  { id: "connection", index: "08", title: "The Connection", short: "Connection" },
] as const;

export const chapterCount = chapters.length;

export function getChapter(id: ChapterId): Chapter {
  const chapter = chapters.find((c) => c.id === id);
  if (!chapter) throw new Error(`Unknown chapter: ${id}`);
  return chapter;
}

/** DOM id of a chapter's heading, used for aria-labelledby. */
export const chapterHeadingId = (id: ChapterId) => `${id}-heading`;
