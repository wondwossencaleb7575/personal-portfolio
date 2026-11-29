import { ChapterLabel, ChapterWrapper } from "@/components/layout/ChapterWrapper";
import { Reveal } from "@/components/motion/Reveal";
import { chapterHeadingId } from "@/data/navigation";
import { contact } from "@/data/profile";

/**
 * 08 — The Connection. Uses only the channels already published on the
 * Eagle Labs site (data/profile.ts). No form until a backend is in scope.
 */
export function Connection() {
  return (
    <ChapterWrapper id="connection" className="gutter min-h-svh">
      <ChapterLabel id="connection" />

      <Reveal>
        <h2 id={chapterHeadingId("connection")} className="mt-10 max-w-[14ch] text-mega">
          Have a project <span className="text-accent">in mind?</span>
        </h2>
        <p className="mt-10 max-w-xl text-lead text-muted">
          Tell us what you need and we&rsquo;ll figure out the right next step.
        </p>
      </Reveal>

      <Reveal as="ul" variant="stagger" className="mt-16 border-b border-line md:mt-24">
        {contact.map((channel) => (
          <li key={channel.label} className="border-t border-line">
            <a
              href={channel.href}
              {...(channel.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
              className="group grid gap-1 py-6 md:grid-cols-12 md:items-baseline md:py-8"
            >
              <span className="label md:col-span-3">{channel.label}</span>
              <span className="font-display text-title break-all transition-[color,transform] duration-500 ease-out-expo group-hover:translate-x-2 group-hover:text-accent-soft group-focus-visible:text-accent-soft md:col-span-8">
                {channel.value}
              </span>
              <span aria-hidden className="hidden text-right text-muted transition-colors group-hover:text-accent-soft md:col-span-1 md:block">
                ↗
              </span>
              {channel.href.startsWith("http") && <span className="sr-only"> (opens in a new tab)</span>}
            </a>
          </li>
        ))}
      </Reveal>
    </ChapterWrapper>
  );
}
