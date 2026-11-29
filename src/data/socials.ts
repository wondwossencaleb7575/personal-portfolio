/**
 * Chapter 08 — The Connection.
 *
 * Verified: channels already published on Caleb's Eagle Labs site.
 * Placeholders: GitHub and LinkedIn — not invented; fill in `href`/`value`.
 * Confirm the email is the one Caleb wants on his personal portfolio.
 */
import { placeholder, type Editable } from "./site";

export interface Channel {
  label: string;
  value: string;
  href: string;
}

export interface ChannelSlot {
  label: string;
  channel: Editable<Channel>;
  /** Primary channels are shown larger. */
  primary?: boolean;
}

export const channels: readonly ChannelSlot[] = [
  {
    label: "Email",
    primary: true,
    channel: { label: "Email", value: "eaglelabs7575@gmail.com", href: "mailto:eaglelabs7575@gmail.com" },
  },
  { label: "GitHub", channel: placeholder("GitHub profile URL") },
  { label: "LinkedIn", channel: placeholder("LinkedIn profile URL") },
  { label: "Telegram", channel: { label: "Telegram", value: "@yahweh_calu", href: "https://t.me/yahweh_calu" } },
  {
    label: "Instagram",
    channel: { label: "Instagram", value: "@yahweh_calu", href: "https://www.instagram.com/yahweh_calu" },
  },
  { label: "TikTok", channel: { label: "TikTok", value: "@yahweh_calu", href: "https://www.tiktok.com/@yahweh_calu" } },
];

export const closing = {
  headline: ["Let's build", "what comes next."] as const,
  line: "Have a project in mind? Tell us what you need and we'll figure out the right next step.",
} as const;
