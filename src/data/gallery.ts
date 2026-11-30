/**
 * Eagle Labs Academy — teaching gallery (shown in Chapter 06, The Vision).
 *
 * Real photographs Caleb supplied from his own Python sessions only. Never
 * stock images, generated scenes or invented captions.
 *
 * Privacy rules for every photo added here:
 * - No identifiable students without permission: Caleb confirms consent
 *   (from the students, or their parents/guardians for minors) before a
 *   photo showing a face is published. Photos taken from behind are
 *   preferred.
 * - Names, file paths, accounts and other personal details on screens are
 *   blurred before the file is added (the projector photo's Windows user
 *   name is blurred).
 * - Files are re-encoded to WebP, which also strips camera metadata.
 *
 * To add a photo: export it as WebP (about 1600px wide) into
 * public/academy/gallery/, then replace one of the placeholder slots below
 * with `{ src, width, height, alt, caption, kind }`.
 */
import { placeholder, type Editable } from "./site";

export type GalleryKind = "Teaching moment" | "Classroom activity" | "Course session" | "Learning environment";

export interface GalleryPhoto {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  kind: GalleryKind;
}

export const teachingGallery = {
  label: "Eagle Labs Academy · In the classroom",
  title: "Teaching Python.",
  /** Caleb's own statement (update brief). */
  intro: "Through Eagle Labs Academy, I’ve taught Python programming to six students, helping beginners develop their first programming skills.",
  photos: [
    {
      src: "/academy/gallery/python-session-code.webp",
      width: 1600,
      height: 1200,
      alt: "A projector showing VS Code with a short Python program using variables and input(), in a dark room",
      caption: "Python on the projector — variables, data types and input().",
      kind: "Teaching moment",
    },
    {
      src: "/academy/gallery/python-classroom.webp",
      width: 1600,
      height: 1200,
      alt: "Students seen from behind, coding on their own laptops; the projected slide announces the next session, Variables & Data",
      caption: "Students coding on their own laptops. Next on the slide: Variables & Data.",
      kind: "Classroom activity",
    },
    placeholder("Course session photo — public/academy/gallery/<name>.webp (faces only with permission)"),
    placeholder("Learning environment photo — public/academy/gallery/<name>.webp"),
  ] satisfies readonly Editable<GalleryPhoto>[],
} as const;
