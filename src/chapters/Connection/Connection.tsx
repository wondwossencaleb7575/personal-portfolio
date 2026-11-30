import { isPlaceholder } from "@/data/site";
import { PlaceholderChip } from "@/components/content/Editable";
import { ChapterLabel, ChapterWrapper } from "@/components/layout/ChapterWrapper";
import { ChannelIcon } from "@/components/content/ChannelIcon";
import Image from "next/image";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { chapterHeadingId } from "@/data/navigation";
import { CopyEmail } from "./CopyEmail";
import { ReturnToOrigin } from "./ReturnToOrigin";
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
      {/* Closing visual: the opening object returns, faint, behind the last line — a bookend. */}
      <div
        aria-hidden
        className="pointer-events-none absolute top-0 right-0 -z-10 h-svh w-full opacity-25 [mask-image:radial-gradient(60%_60%_at_70%_40%,black,transparent)] md:w-[70%] md:opacity-35"
      >
        <Image src="/hero/origin-desktop.webp" alt="" fill sizes="(min-width: 768px) 70vw, 100vw" className="object-cover object-[60%_40%]" />
      </div>
      <ChapterLabel id="connection" />

      <Reveal variant="lines" as="div" className="mt-10">
        <SplitReveal as="h2" mode="chars" id={chapterHeadingId("connection")} className="text-mega uppercase">
          {closing.headline.map((line, i) => (
            <span key={line} className={`block ${i === 1 ? "text-accent" : ""}`}>
              {line}
              {i < closing.headline.length - 1 && " "}
            </span>
          ))}
        </SplitReveal>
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
                data-cursor={channel.href.startsWith("mailto:") ? "Write" : "Open"}
                {...(channel.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                className="group grid gap-1 py-6 md:grid-cols-12 md:items-baseline md:py-7"
              >
                <span className="label flex items-center gap-3 md:col-span-3">
                  <ChannelIcon
                    name={icon}
                    className="text-text transition-[color,transform] duration-500 ease-out-expo group-hover:-translate-y-0.5 group-hover:text-accent-soft group-focus-visible:text-accent-soft"
                  />
                  {label}
                </span>
                <span
                  className={`font-display [overflow-wrap:anywhere] transition-[color,transform] duration-500 ease-out-expo group-hover:translate-x-2 group-hover:text-accent-soft group-focus-visible:text-accent-soft md:col-span-8 ${primary ? "text-[clamp(1.4rem,4.2vw,3.75rem)] leading-tight tracking-[-0.03em]" : "text-title"}`}
                >
                  {channel.value}
                </span>
                <span aria-hidden className="hidden text-right text-muted transition-colors group-hover:text-accent-soft md:col-span-1 md:block">
                  ↗
                </span>
                {channel.href.startsWith("http") && <span className="sr-only"> (opens in a new tab)</span>}
              </a>
            )}
            {!isPlaceholder(channel) && channel.href.startsWith("mailto:") && (
              <div className="-mt-2 pb-6 md:ml-[25%] md:pb-7">
                <CopyEmail email={channel.value} />
              </div>
            )}
          </li>
        ))}
      </Reveal>

      <div className="mt-20 flex justify-center md:mt-28">
        <ReturnToOrigin />
      </div>
    </ChapterWrapper>
  );
}
