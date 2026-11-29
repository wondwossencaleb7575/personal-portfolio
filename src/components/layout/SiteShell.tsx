import type { ReactNode } from "react";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { ChapterRail } from "@/components/navigation/ChapterRail";
import { Navbar } from "@/components/navigation/Navbar";
import { ScrollProgress } from "@/components/navigation/ScrollProgress";
import { Cursor } from "@/components/ui/Cursor";
import { Preloader } from "@/components/ui/Preloader";
import { AmbientLight } from "./AmbientLight";
import { chapters } from "@/data/navigation";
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
      <AmbientLight />
      <ScrollProgress />
      <Navbar />
      <ChapterRail />

      <div id="page">
        <main id="main" tabIndex={-1}>
          {children}
        </main>

        <footer className="gutter border-t border-line pt-16 pb-10">
          <div className="grid gap-12 md:grid-cols-12">
            <div className="md:col-span-6">
              <p className="font-display text-[clamp(3rem,8vw,7rem)] leading-[0.85] font-medium tracking-[-0.05em]">
                {profile.firstName}
                <span className="text-accent">.</span>
              </p>
              <p className="label mt-5">{profile.roles.join(" · ")}</p>
            </div>
            <nav aria-label="Chapters (footer)" className="md:col-span-6">
              <ol className="grid grid-cols-2 gap-x-6 gap-y-3">
                {chapters.map((chapter) => (
                  <li key={chapter.id}>
                    <a href={`#${chapter.id}`} className="group flex items-baseline gap-3 text-muted transition-colors hover:text-text">
                      <span className="label text-accent-soft">{chapter.index}</span>
                      {chapter.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
          <div className="mt-16 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="label">
              {profile.name} — {profile.company}, {profile.location}
            </p>
            <p className="label text-text">{profile.philosophy.join(" ")}</p>
          </div>
        </footer>
      </div>

      <div aria-hidden className="grain" />
      <Cursor />
    </>
  );
}
