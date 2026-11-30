import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo/site";

/**
 * sitemap.xml — the portfolio is a single page. Sitemap URLs must be
 * absolute, so it lists the page only once the domain is configured
 * (SITE_URL, or Vercel's production URL).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  if (!base) return [];
  return [{ url: base.href, changeFrequency: "monthly", priority: 1 }];
}
