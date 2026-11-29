/**
 * Chapter 06 — The Vision: Eagle Labs.
 * Statement and principles come from the published Eagle Labs site; the
 * three directions come from the Phase 3 brief. No size, revenue,
 * customers, staff or partnerships are stated — none were provided.
 * `work` connects each direction to Caleb's own projects (./projects slugs).
 */
export const eagleLabs = {
  name: "Eagle Labs",
  philosophy: ["Build.", "Solve.", "Launch."] as const,
  signature: "Ideas → Code → Impact.",
  statement:
    "Eagle Labs builds useful digital products and solves practical problems with technology — for schools, small businesses and organizations.",
  ambition: "The long-term aim: a technology company working across education, software and artificial intelligence.",
  directions: [
    {
      id: "education",
      index: "01",
      name: "Education",
      line: "Teaching people to build — and building the tools they learn with.",
      work: ["academy", "beginner-python"],
    },
    {
      id: "software",
      index: "02",
      name: "Software",
      line: "Useful products for real institutions and businesses.",
      work: ["exam-portal", "hums-website", "bethel-bot"],
    },
    {
      id: "ai",
      index: "03",
      name: "Artificial intelligence",
      line: "Practical intelligence inside everyday tools.",
      work: [],
    },
  ],
} as const;
