import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { SiteShell } from "@/components/layout/SiteShell";
import { profile } from "@/data/profile";
import { jsonLdScript } from "@/lib/seo/jsonLd";
import { SEO, siteUrl } from "@/lib/seo/site";
import "./globals.css";

// Self-hosted at build time by next/font: no layout shift, no third-party request.
const display = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk-face",
  display: "swap",
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-inter-face",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono-face",
  display: "swap",
  weight: ["400", "500"],
});

const base = siteUrl();

export const metadata: Metadata = {
  ...(base && { metadataBase: base, alternates: { canonical: "/" } }),
  title: SEO.title,
  description: SEO.description,
  applicationName: profile.name,
  authors: [{ name: profile.name }],
  creator: profile.name,
  formatDetection: { telephone: false, address: false, email: false },
  openGraph: {
    type: "profile",
    siteName: profile.name,
    title: SEO.title,
    description: SEO.description,
    locale: "en_US",
    firstName: "Caleb",
    lastName: "Wondwossen",
  },
  twitter: {
    card: "summary_large_image",
    title: SEO.title,
    description: SEO.description,
  },
};

export const viewport: Viewport = {
  themeColor: "#050608",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <noscript>
          <style>{`.preloader{display:none!important}`}</style>
        </noscript>
        <SiteShell>{children}</SiteShell>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(base) }} />
      </body>
    </html>
  );
}
