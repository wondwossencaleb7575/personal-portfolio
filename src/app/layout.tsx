import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { SiteShell } from "@/components/layout/SiteShell";
import { profile } from "@/data/profile";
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

const description = `${profile.name} — ${profile.roles.join(", ")}. Founder of ${profile.company}. ${profile.philosophy.join(" ")}`;

export const metadata: Metadata = {
  title: `${profile.name} — Developer, Founder & Creative Technologist`,
  description,
  applicationName: profile.name,
  authors: [{ name: profile.name }],
  openGraph: {
    type: "website",
    title: profile.name,
    description,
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
      </body>
    </html>
  );
}
