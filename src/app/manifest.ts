import type { MetadataRoute } from "next";
import { profile } from "@/data/profile";
import { SEO } from "@/lib/seo/site";

/** Web app manifest: name, colours and icons for "add to home screen". */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: profile.name,
    short_name: profile.firstName,
    description: SEO.description,
    start_url: "/",
    display: "browser",
    background_color: "#050608",
    theme_color: "#050608",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
