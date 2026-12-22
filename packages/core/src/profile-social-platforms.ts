export const PROFILE_SOCIAL_PLATFORMS = [
  "website",
  "instagram",
  "x",
  "threads",
  "bluesky",
  "mastodon",
  "facebook",
  "linkedin",
  "tiktok",
  "youtube",
  "twitch",
  "reddit",
  "snapchat",
  "pinterest",
  "tumblr",
  "discord",
  "telegram",
  "whatsapp",
  "letterboxd",
  "imdb",
  "trakt",
  "goodreads",
  "storygraph",
  "lastfm",
  "spotify",
  "soundcloud",
  "bandcamp",
  "vimeo",
  "github",
  "gitlab",
  "stackoverflow",
  "devto",
  "medium",
  "substack",
  "codepen",
  "behance",
  "dribbble",
  "figma",
  "itch",
  "steam",
  "patreon",
  "kofi",
  "buymeacoffee",
  "linktree",
] as const;

export type ProfileSocialPlatform = (typeof PROFILE_SOCIAL_PLATFORMS)[number];

export type SocialHandleConfig = {
  pattern: RegExp;
  toUrl: (handle: string) => string;
};

export type SocialPlatformConfig = {
  label: string;
  placeholder: string;
  hosts: readonly string[];
  canonicalHost?: string;
  anyHost?: boolean;
  handle?: SocialHandleConfig;
};
