import { isPlaceholder } from "@/data/site";
import { PlaceholderChip } from "@/components/content/Editable";
import { ChapterLabel, ChapterWrapper } from "@/components/layout/ChapterWrapper";
import { ChannelIcon } from "@/components/content/ChannelIcon";
import { Reveal } from "@/components/motion/Reveal";
import { chapterHeadingId } from "@/data/navigation";
import { channels, closing } from "@/data/socials";
import { SHOW_PLACEHOLDERS } from "@/data/site";

/**
 * 08 — The Connection. The closing line answers the hero's
 * "Building what comes next." Channels (with recognisable marks) come from
 * data/socials.ts; any slot still marked as a placeholder renders as one.
 * Ends with a way back to the origin.
 */
export function Connection() {
  const visible = channels.filter((slot) => SHOW_PLACEHOLDERS || !isPlaceholder(slot.channel));

  return (
    <ChapterWrapper id="connection" className="gutter relative min-h-svh overflow-clip">
      <div
        aria-hidden
        className="pointer-events-none absolute right-[-20%] bottom-[-30%] -z-10 aspect-square w-[min(110vw,64rem)] rounded-full bg-[radial-gradient(circle,var(--color-glow-faint),transparent_65%)]"
      />
      <ChapterLabel id="connection" />

      <Reveal variant="lines" as="div" className="mt-10">
        <h2 id={chapterHeadingId("connection")} className="text-mega uppercase">
          {closing.headline.map((line, i) => (
            <span key={line} className="line-mask">
              <span data-line className={`block ${i === 1 ? "text-accent" : ""}`}>
                {line}
              </span>
            </span>
          ))}
        </h2>
        <div data-rule className="mt-10 h-px w-full bg-line-strong" />
        <p data-fade className="mt-8 max-w-xl text-lead text-muted">
          {closing.line}
        </p>
      </Reveal>

      <Reveal as="ul" variant="stagger" className="mt-16 border-b border-line md:mt-24">
        {visible.map(({ label, channel, primary, icon }) => (
          <li key={label} className="border-t border-line">
            {isPlaceholder(channel) ? (
              <div className="grid gap-2 py-6 md:grid-cols-12 md:items-center md:py-7">
                <span className="label md:col-span-3">{label}</span>
                <span className="md:col-span-9">
                  <PlaceholderChip hint={channel.hint} />
                </span>
              </div>
            ) : (
              <a
                href={channel.href}
                {...(channel.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                className="group grid gap-1 py-6 md:grid-cols-12 md:items-baseline md:py-7"
              >
                <span className="label flex items-center gap-3 md:col-span-3">
                  <ChannelIcon name={icon} className="text-text transition-colors group-hover:text-accent-soft" />
                  {label}
                </span>
                <span
                  className={`font-display [overflow-wrap:anywhere] transition-[color,transform] duration-500 ease-out-expo group-hover:translate-x-2 group-hover:text-accent-soft group-focus-visible:text-accent-soft md:col-span-8 ${primary ? "text-[clamp(1.5rem,5.6vw,5rem)] leading-tight tracking-[-0.03em]" : "text-title"}`}
                >
                  {channel.value}
                </span>
                <span aria-hidden className="hidden text-right text-muted transition-colors group-hover:text-accent-soft md:col-span-1 md:block">
                  ↗
                </span>
                {channel.href.startsWith("http") && <span className="sr-only"> (opens in a new tab)</span>}
              </a>
            )}
          </li>
        ))}
      </Reveal>

      <div className="mt-20 flex justify-center md:mt-28">
        <a href="#arrival" className="group flex flex-col items-center gap-4 text-center" aria-label="Back to the top: return to the origin">
          <span aria-hidden className="relative flex size-16 items-center justify-center rounded-full border border-line-strong transition-colors duration-500 group-hover:border-accent-soft">
            <span className="transition-transform duration-500 ease-out-expo group-hover:-translate-y-1">↑</span>
          </span>
          <span className="label transition-colors group-hover:text-text">Return to the origin</span>
        </a>
      </div>
    </ChapterWrapper>
  );
}
