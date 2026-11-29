/**
 * Chapter 08 — The Connection. All channels confirmed by Caleb (content
 * brief and his published Eagle Labs site). Email is his preferred
 * portfolio contact.
 */
import type { ChannelIconName } from "@/components/content/ChannelIcon";
import type { Editable } from "./site";

export interface Channel {
  label: string;
  value: string;
  href: string;
}

export interface ChannelSlot {
  label: string;
  icon: ChannelIconName;
  channel: Editable<Channel>;
  /** Primary channels are shown larger. */
  primary?: boolean;
}

export const channels: readonly ChannelSlot[] = [
  {
    label: "Email",
    icon: "email",
    primary: true,
    channel: { label: "Email", value: "eaglelabs7575@gmail.com", href: "mailto:eaglelabs7575@gmail.com" },
  },
  {
    label: "GitHub",
    icon: "github",
    channel: { label: "GitHub", value: "wondwossencaleb7575", href: "https://github.com/wondwossencaleb7575" },
  },
  {
    label: "LinkedIn",
    icon: "linkedin",
    channel: {
      label: "LinkedIn",
      value: "Caleb Wondwossen",
      href: "https://www.linkedin.com/in/caleb-wondwossen-a41515443/",
    },
  },
  {
    label: "Telegram",
    icon: "telegram",
    channel: { label: "Telegram", value: "@yahweh_calu", href: "https://t.me/yahweh_calu" },
  },
  {
    label: "Instagram",
    icon: "instagram",
    channel: { label: "Instagram", value: "@yahweh_calu", href: "https://www.instagram.com/yahweh_calu" },
  },
  {
    label: "TikTok",
    icon: "tiktok",
    channel: { label: "TikTok", value: "@yahweh_calu", href: "https://www.tiktok.com/@yahweh_calu" },
  },
];

export const closing = {
  headline: ["Let's build", "what comes next."] as const,
  line: "Have a project in mind? Tell us what you need and we'll figure out the right next step.",
} as const;
