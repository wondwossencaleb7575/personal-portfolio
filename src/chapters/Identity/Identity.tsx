import { ChapterLabel, ChapterWrapper } from "@/components/layout/ChapterWrapper";
import { chapterHeadingId } from "@/data/navigation";
import { identity, profile } from "@/data/profile";

/**
 * 02 — The Identity. The representative PINNED chapter.
 * Each role is drawn twice: an outline layer and a solid layer the scene
 * wipes in with scroll (see `identity` in lib/animations/scenes.ts).
 * Without motion the solid layer is simply fully visible.
 */
export function Identity() {
  return (
    <ChapterWrapper
      id="identity"
      layout="pinned"
      scene="identity"
      stageClassName="gutter flex min-h-svh flex-col justify-center gap-10 py-[calc(var(--nav-height)+2rem)] md:gap-14"
    >
      <div className="flex items-center justify-between gap-6">
        <ChapterLabel id="identity" />
        <div aria-hidden className="hidden h-px w-40 bg-line md:block">
          <div data-identity="progress" className="h-px w-full origin-left bg-accent-soft" />
        </div>
      </div>

      <h2 id={chapterHeadingId("identity")} className="sr-only">
        {profile.roles.join(", ")}
      </h2>

      <ul className="grid gap-6 md:gap-4">
        {identity.map(({ role, detail }, i) => (
          <li
            key={role}
            data-identity="row"
            className="grid items-baseline gap-2 border-t border-line pt-4 md:grid-cols-12 md:gap-6"
          >
            <span className="label tabular-nums md:col-span-1">0{i + 1}</span>
            <p className="relative font-display text-[clamp(2.4rem,6.6vw,7.25rem)] leading-[0.95] font-medium tracking-[-0.045em] md:col-span-8">
              <span className="text-outline">{role}</span>
              <span data-identity="fill" aria-hidden className="absolute inset-0 text-text">
                {role}
              </span>
            </p>
            <p data-identity="detail" className="text-muted md:col-span-3 md:text-right">
              {detail}
            </p>
          </li>
        ))}
      </ul>

      <p data-identity="summary" className="max-w-2xl text-lead text-muted">
        {profile.summary}
      </p>
    </ChapterWrapper>
  );
}
