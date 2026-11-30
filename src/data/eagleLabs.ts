/**
 * Chapter 06 — The Vision: Eagle Labs.
 * Statement and principles: the published Eagle Labs site. Directions and
 * the long-term ambition: Caleb's content brief — presented as a goal, never
 * as a position already reached. No size, revenue, customers, staff or
 * partnerships are stated. `work` links Caleb's projects (./projects slugs);
 * `activities` lists verified work that is not a software product;
 * `planned` lists work that has not started yet (shown as "Planned").
 */
export const eagleLabs = {
  name: "Eagle Labs",
  philosophy: ["Build.", "Solve.", "Launch."] as const,
  signature: "Ideas → Code → Impact.",
  statement:
    "Eagle Labs builds useful digital products and solves practical problems with technology — for schools, small businesses and organizations.",
  ambition: {
    label: "The long-term goal",
    text: "To build Eagle Labs into one of the biggest technology companies in Ethiopia — across education, software and artificial intelligence.",
  },
  directions: [
    {
      id: "education",
      index: "01",
      name: "Education",
      line: "Teaching people to build — and building the tools they learn with.",
      work: ["academy", "beginner-python"],
      activities: ["Taught Python programming to six students through Eagle Labs Academy"],
      planned: ["A Python Programming course"],
    },
    {
      id: "software",
      index: "02",
      name: "Software development",
      line: "Useful products for real institutions and businesses.",
      work: ["exam-portal", "hums-website", "language-school-learning-system", "bethel-bot"],
      activities: [],
      planned: [],
    },
    {
      id: "ai",
      index: "03",
      name: "Artificial intelligence",
      line: "Practical intelligence inside everyday tools.",
      work: [],
      activities: [
        "Teaching AI-related classes at Eagle Labs Academy, using Claude as a teaching tool",
        "Currently learning AI engineering and prompt engineering",
      ],
      planned: ["An AI Prompt Engineering course"],
    },
  ],
} as const;
