/**
 * The public site URL, used for canonical links, the sitemap, robots.txt
 * and JSON-LD. Never hardcoded: set `SITE_URL` (e.g. https://example.com)
 * once the production domain is confirmed. On Vercel, the project's
 * production domain is used automatically when SITE_URL is absent.
 * Returns null when no domain is known — canonical and sitemap URLs are
 * then omitted rather than guessed.
 */
export function siteUrl(): URL | null {
  const explicit = process.env.SITE_URL?.trim();
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const raw = explicit || (vercel ? `https://${vercel}` : "");
  if (!raw) return null;
  try {
    const url = new URL(raw);
    return url.protocol === "https:" || url.protocol === "http:" ? url : null;
  } catch {
    return null;
  }
}

export const SEO = {
  title: "Caleb Wondwossen | Developer, Founder & Creative Technologist",
  description:
    "Explore the work, projects, and vision of Caleb Wondwossen, developer and founder of Eagle Labs, working across software development, education, and artificial intelligence.",
} as const;
