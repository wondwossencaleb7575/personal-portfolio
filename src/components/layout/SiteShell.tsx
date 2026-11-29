import type { ReactNode } from "react";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Navbar } from "@/components/navigation/Navbar";
import { ScrollProgress } from "@/components/navigation/ScrollProgress";
import { Preloader } from "@/components/ui/Preloader";
import { profile } from "@/data/profile";

/**
 * Application frame shared by every page: scrolling engine, preloader,
 * navigation, progress, the main landmark and the footer.
 * Order matters for effects: SmoothScroll mounts first so Lenis exists
 * before the preloader and navigation look for it.
 */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <SmoothScroll />
      <Preloader />
      <ScrollProgress />
      <Navbar />

      <div id="page">
        <main id="main" tabIndex={-1}>
          {children}
        </main>

        <footer className="gutter flex flex-col gap-4 border-t border-line py-10 sm:flex-row sm:items-center sm:justify-between">
          <p className="label">
            {profile.name} — {profile.company}
          </p>
          <p className="label">{profile.philosophy.join(" ")}</p>
          <a href="#arrival" className="label transition-colors duration-300 hover:text-text">
            Back to top ↑
          </a>
        </footer>
      </div>

      <div aria-hidden className="grain" />
    </>
  );
}
