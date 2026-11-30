import { profile } from "@/data/profile";
import { channels } from "@/data/socials";
import { isPlaceholder } from "@/data/site";

/**
 * Structured data (schema.org JSON-LD): one Person and the Organization he
 * founded. Only facts already published on the site — no ratings, awards,
 * employers, dates or sizes. URLs that need the site's domain are added
 * only when it is configured.
 */
export function buildJsonLd(base: URL | null) {
  const sameAs = channels.flatMap(({ channel }) =>
    !isPlaceholder(channel) && channel.href.startsWith("https://") ? [channel.href] : [],
  );
  const email = channels.find((slot) => slot.icon === "email")?.channel;

  const personId = base ? new URL("/#person", base).href : "#person";
  const orgId = base ? new URL("/#eagle-labs", base).href : "#eagle-labs";

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        name: profile.name,
        jobTitle: profile.roles.join(", "),
        description: `Developer and founder of ${profile.company}, working across software development, education, and artificial intelligence.`,
        ...(base && { url: base.href, image: new URL("/identity/caleb-wondwossen.webp", base).href }),
        ...(email && !isPlaceholder(email) && { email: email.href }),
        homeLocation: { "@type": "Country", name: profile.location },
        sameAs,
      },
      {
        "@type": "Organization",
        "@id": orgId,
        name: profile.company,
        slogan: profile.philosophy.join(" "),
        founder: { "@id": personId },
      },
    ],
  };
}

/** Serialised for a <script> tag; "<" is escaped so content can never close the tag. */
export function jsonLdScript(base: URL | null): string {
  return JSON.stringify(buildJsonLd(base)).replace(/</g, "\\u003c");
}
