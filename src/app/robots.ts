import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo/site";

/** robots.txt — everything is public; points to the sitemap when the domain is known. */
export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  return {
    rules: { userAgent: "*", allow: "/" },
    ...(base && { sitemap: new URL("/sitemap.xml", base).href, host: base.origin }),
  };
}
