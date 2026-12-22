import {
  AtSign,
  AudioLines,
  BookMarked,
  BookOpen,
  Clapperboard,
  Cloud,
  Code2,
  Codepen,
  Coffee,
  Disc3,
  Dribbble,
  Facebook,
  Feather,
  Figma,
  Film,
  Gamepad2,
  Ghost,
  Github,
  Gitlab,
  Globe,
  Headphones,
  Heart,
  Instagram,
  Layers,
  Linkedin,
  Link2,
  MessageCircle,
  MessagesSquare,
  Music2,
  Newspaper,
  Palette,
  PenLine,
  Pin,
  Radio,
  Send,
  Twitch,
  Twitter,
  Video,
  Youtube,
  type LucideIcon,
} from "lucide-react";
import {
  PROFILE_SOCIAL_PLATFORMS,
  type ProfileSocialPlatform,
  type ProfileSocials,
} from "@/types/api";

type SocialPlatformMeta = {
  label: string;
  icon: LucideIcon;
  placeholder: string;
};

export const SOCIAL_PLATFORM_META: Record<ProfileSocialPlatform, SocialPlatformMeta> = {
  website: { label: "Website", icon: Globe, placeholder: "https://your-site.com" },
  instagram: { label: "Instagram", icon: Instagram, placeholder: "@username" },
  x: { label: "X", icon: Twitter, placeholder: "@username" },
  threads: { label: "Threads", icon: AtSign, placeholder: "@username" },
  bluesky: { label: "Bluesky", icon: Feather, placeholder: "user.bsky.social" },
  mastodon: { label: "Mastodon", icon: MessageCircle, placeholder: "@user@instance.social" },
  facebook: { label: "Facebook", icon: Facebook, placeholder: "username" },
  linkedin: { label: "LinkedIn", icon: Linkedin, placeholder: "username" },
  tiktok: { label: "TikTok", icon: Music2, placeholder: "@username" },
  youtube: { label: "YouTube", icon: Youtube, placeholder: "@channel" },
  twitch: { label: "Twitch", icon: Twitch, placeholder: "username" },
  reddit: { label: "Reddit", icon: MessagesSquare, placeholder: "username" },
  snapchat: { label: "Snapchat", icon: Ghost, placeholder: "username" },
  pinterest: { label: "Pinterest", icon: Pin, placeholder: "username" },
  tumblr: { label: "Tumblr", icon: PenLine, placeholder: "username" },
  discord: { label: "Discord", icon: MessagesSquare, placeholder: "https://discord.com/users/..." },
  telegram: { label: "Telegram", icon: Send, placeholder: "username" },
  whatsapp: { label: "WhatsApp", icon: MessageCircle, placeholder: "15551234567" },
  letterboxd: { label: "Letterboxd", icon: Film, placeholder: "username" },
  imdb: { label: "IMDb", icon: Clapperboard, placeholder: "ur12345678" },
  trakt: { label: "Trakt", icon: Radio, placeholder: "username" },
  goodreads: { label: "Goodreads", icon: BookOpen, placeholder: "12345678" },
  storygraph: { label: "StoryGraph", icon: BookMarked, placeholder: "username" },
  lastfm: { label: "Last.fm", icon: Headphones, placeholder: "username" },
  spotify: { label: "Spotify", icon: AudioLines, placeholder: "username" },
  soundcloud: { label: "SoundCloud", icon: Cloud, placeholder: "username" },
  bandcamp: { label: "Bandcamp", icon: Disc3, placeholder: "username" },
  vimeo: { label: "Vimeo", icon: Video, placeholder: "username" },
  github: { label: "GitHub", icon: Github, placeholder: "username" },
  gitlab: { label: "GitLab", icon: Gitlab, placeholder: "username" },
  stackoverflow: { label: "Stack Overflow", icon: Layers, placeholder: "123456" },
  devto: { label: "Dev.to", icon: Code2, placeholder: "username" },
  medium: { label: "Medium", icon: PenLine, placeholder: "username" },
  substack: { label: "Substack", icon: Newspaper, placeholder: "username" },
  codepen: { label: "CodePen", icon: Codepen, placeholder: "username" },
  behance: { label: "Behance", icon: Palette, placeholder: "username" },
  dribbble: { label: "Dribbble", icon: Dribbble, placeholder: "username" },
  figma: { label: "Figma", icon: Figma, placeholder: "username" },
  itch: { label: "itch.io", icon: Gamepad2, placeholder: "username" },
  steam: { label: "Steam", icon: Gamepad2, placeholder: "username" },
  patreon: { label: "Patreon", icon: Heart, placeholder: "username" },
  kofi: { label: "Ko-fi", icon: Coffee, placeholder: "username" },
  buymeacoffee: { label: "Buy Me a Coffee", icon: Coffee, placeholder: "username" },
  linktree: { label: "Linktree", icon: Link2, placeholder: "username" },
};

export const socialInputsFromProfile = (
  socials?: ProfileSocials | null,
): ProfileSocials => ({ ...socials });

export type ProfileSocialLink = {
  platform: ProfileSocialPlatform;
  label: string;
  icon: LucideIcon;
  url: string;
  display: string;
};

const HOST_DISPLAY_PLATFORMS = new Set<ProfileSocialPlatform>([
  "website",
  "tumblr",
  "bandcamp",
  "substack",
  "itch",
]);

const PATH_SEGMENT_INDEX: Partial<Record<ProfileSocialPlatform, number>> = {
  goodreads: 2,
};

// URLs with a fixed path prefix before the handle (e.g. LinkedIn /in/<id>).
const PREFIXED_PROFILE_PATHS: Partial<
  Record<ProfileSocialPlatform, readonly string[]>
> = {
  bluesky: ["profile"],
  discord: ["users"],
  facebook: ["people"],
  imdb: ["user"],
  lastfm: ["user"],
  linkedin: ["in", "company", "school"],
  reddit: ["user", "u"],
  snapchat: ["add"],
  spotify: ["user"],
  stackoverflow: ["users"],
  steam: ["id", "profiles"],
  storygraph: ["profile"],
  trakt: ["users"],
  youtube: ["channel", "c", "user"],
};

const NO_AT_PREFIX_PLATFORMS = new Set<ProfileSocialPlatform>([
  "imdb",
  "goodreads",
  "stackoverflow",
]);

const parseHttpUrl = (value: string): URL | null => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url : null;
  } catch {
    return null;
  }
};

const decodeSegment = (segment: string): string => {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
};

const socialDisplay = (platform: ProfileSocialPlatform, url: URL): string => {
  const hostname = url.hostname.replace(/^www\./, "");

  if (HOST_DISPLAY_PLATFORMS.has(platform)) {
    return hostname;
  }

  const segments = url.pathname.split("/").filter(Boolean);
  const prefixes = PREFIXED_PROFILE_PATHS[platform];
  const prefixIndex = prefixes
    ? segments.findIndex((item) => prefixes.includes(item.toLowerCase()))
    : -1;
  const segment =
    prefixIndex >= 0
      ? segments[prefixIndex + 1]
      : segments[PATH_SEGMENT_INDEX[platform] ?? 0];
  if (!segment) {
    return hostname;
  }

  const handle = decodeSegment(segment);
  if (platform === "mastodon") {
    const withAt = handle.startsWith("@") ? handle : `@${handle}`;
    return `${withAt}@${hostname}`;
  }

  if (NO_AT_PREFIX_PLATFORMS.has(platform)) {
    return handle;
  }

  return handle.startsWith("@") ? handle : `@${handle}`;
};

export const getProfileSocialLinks = (
  socials?: ProfileSocials | null,
): ProfileSocialLink[] => {
  if (!socials) {
    return [];
  }

  const links: ProfileSocialLink[] = [];
  for (const platform of PROFILE_SOCIAL_PLATFORMS) {
    const rawUrl = socials[platform];
    if (!rawUrl) {
      continue;
    }

    const parsed = parseHttpUrl(rawUrl);
    if (!parsed) {
      continue;
    }

    const meta = SOCIAL_PLATFORM_META[platform];
    links.push({
      platform,
      label: meta.label,
      icon: meta.icon,
      url: parsed.toString(),
      display: socialDisplay(platform, parsed),
    });
  }

  return links;
};
