// The one catalog of public Profile social platforms: IDs, labels, placeholders,
// accepted hosts and handle rules. API validation, web detection/display and the
// wire contract's platform enum all read from here.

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

const pathHandle = (baseUrl: string, pattern: RegExp): SocialHandleConfig => ({
  pattern,
  toUrl: (handle) => `${baseUrl}${handle}`,
});

const subdomainHandle = (domain: string, pattern: RegExp): SocialHandleConfig => ({
  pattern,
  toUrl: (handle) => `https://${handle}.${domain}`,
});

const MASTODON_HANDLE_PATTERN = /^[A-Za-z0-9_]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export const PROFILE_SOCIAL_PLATFORM_CONFIG: Record<
  ProfileSocialPlatform,
  SocialPlatformConfig
> = {
  website: {
    label: "Website",
    placeholder: "https://your-site.com",
    hosts: [],
    anyHost: true,
  },
  instagram: {
    label: "Instagram",
    placeholder: "@username",
    hosts: ["instagram.com"],
    canonicalHost: "www.instagram.com",
    handle: pathHandle("https://www.instagram.com/", /^[A-Za-z0-9._]{1,30}$/),
  },
  x: {
    label: "X",
    placeholder: "@username",
    hosts: ["x.com", "twitter.com"],
    canonicalHost: "x.com",
    handle: pathHandle("https://x.com/", /^[A-Za-z0-9_]{1,15}$/),
  },
  threads: {
    label: "Threads",
    placeholder: "@username",
    hosts: ["threads.com", "threads.net"],
    canonicalHost: "www.threads.com",
    handle: pathHandle("https://www.threads.com/@", /^[A-Za-z0-9._]{1,30}$/),
  },
  bluesky: {
    label: "Bluesky",
    placeholder: "user.bsky.social",
    hosts: ["bsky.app"],
    canonicalHost: "bsky.app",
    handle: pathHandle("https://bsky.app/profile/", /^[A-Za-z0-9.-]{3,253}$/),
  },
  mastodon: {
    label: "Mastodon",
    placeholder: "@user@instance.social",
    hosts: [],
    anyHost: true,
    handle: {
      pattern: MASTODON_HANDLE_PATTERN,
      toUrl: (handle) => {
        const separator = handle.indexOf("@");
        const user = handle.slice(0, separator);
        const host = handle.slice(separator + 1).toLowerCase();
        return `https://${host}/@${user}`;
      },
    },
  },
  facebook: {
    label: "Facebook",
    placeholder: "username",
    hosts: ["facebook.com", "fb.com"],
    canonicalHost: "www.facebook.com",
    handle: pathHandle("https://www.facebook.com/", /^[A-Za-z0-9.]{1,50}$/),
  },
  linkedin: {
    label: "LinkedIn",
    placeholder: "username",
    hosts: ["linkedin.com"],
    canonicalHost: "www.linkedin.com",
    handle: pathHandle("https://www.linkedin.com/in/", /^[A-Za-z0-9_-]{2,100}$/),
  },
  tiktok: {
    label: "TikTok",
    placeholder: "@username",
    hosts: ["tiktok.com"],
    canonicalHost: "www.tiktok.com",
    handle: pathHandle("https://www.tiktok.com/@", /^[A-Za-z0-9._]{2,24}$/),
  },
  youtube: {
    label: "YouTube",
    placeholder: "@channel",
    hosts: ["youtube.com"],
    canonicalHost: "www.youtube.com",
    handle: pathHandle("https://www.youtube.com/@", /^[A-Za-z0-9._-]{3,30}$/),
  },
  twitch: {
    label: "Twitch",
    placeholder: "username",
    hosts: ["twitch.tv"],
    canonicalHost: "www.twitch.tv",
    handle: pathHandle("https://www.twitch.tv/", /^[A-Za-z0-9_]{3,25}$/),
  },
  reddit: {
    label: "Reddit",
    placeholder: "username",
    hosts: ["reddit.com"],
    canonicalHost: "www.reddit.com",
    handle: pathHandle("https://www.reddit.com/user/", /^[A-Za-z0-9_-]{3,20}$/),
  },
  snapchat: {
    label: "Snapchat",
    placeholder: "username",
    hosts: ["snapchat.com"],
    canonicalHost: "www.snapchat.com",
    handle: pathHandle("https://www.snapchat.com/add/", /^[A-Za-z0-9._-]{3,30}$/),
  },
  pinterest: {
    label: "Pinterest",
    placeholder: "username",
    hosts: ["pinterest.com"],
    canonicalHost: "www.pinterest.com",
    handle: pathHandle("https://www.pinterest.com/", /^[A-Za-z0-9._]{1,50}$/),
  },
  tumblr: {
    label: "Tumblr",
    placeholder: "username",
    hosts: ["tumblr.com"],
    handle: subdomainHandle("tumblr.com", /^[A-Za-z0-9-]{1,63}$/),
  },
  discord: {
    label: "Discord",
    placeholder: "https://discord.com/users/...",
    hosts: ["discord.com", "discord.gg", "discordapp.com"],
  },
  telegram: {
    label: "Telegram",
    placeholder: "username",
    hosts: ["t.me", "telegram.me"],
    canonicalHost: "t.me",
    handle: pathHandle("https://t.me/", /^[A-Za-z0-9_]{5,32}$/),
  },
  whatsapp: {
    label: "WhatsApp",
    placeholder: "15551234567",
    hosts: ["wa.me", "whatsapp.com"],
    handle: pathHandle("https://wa.me/", /^\d{7,15}$/),
  },
  letterboxd: {
    label: "Letterboxd",
    placeholder: "username",
    hosts: ["letterboxd.com"],
    canonicalHost: "letterboxd.com",
    handle: pathHandle("https://letterboxd.com/", /^[A-Za-z0-9_-]{1,40}$/),
  },
  imdb: {
    label: "IMDb",
    placeholder: "ur12345678",
    hosts: ["imdb.com"],
    canonicalHost: "www.imdb.com",
    handle: pathHandle("https://www.imdb.com/user/", /^ur\d+$/i),
  },
  trakt: {
    label: "Trakt",
    placeholder: "username",
    hosts: ["trakt.tv"],
    canonicalHost: "trakt.tv",
    handle: pathHandle("https://trakt.tv/users/", /^[A-Za-z0-9._-]{1,50}$/),
  },
  goodreads: {
    label: "Goodreads",
    placeholder: "12345678",
    hosts: ["goodreads.com"],
    canonicalHost: "www.goodreads.com",
    handle: pathHandle("https://www.goodreads.com/user/show/", /^\d+$/),
  },
  storygraph: {
    label: "StoryGraph",
    placeholder: "username",
    hosts: ["thestorygraph.com"],
    canonicalHost: "app.thestorygraph.com",
    handle: pathHandle(
      "https://app.thestorygraph.com/profile/",
      /^[A-Za-z0-9._-]{1,50}$/,
    ),
  },
  lastfm: {
    label: "Last.fm",
    placeholder: "username",
    hosts: ["last.fm"],
    canonicalHost: "www.last.fm",
    handle: pathHandle("https://www.last.fm/user/", /^[A-Za-z0-9_-]{2,32}$/),
  },
  spotify: {
    label: "Spotify",
    placeholder: "username",
    hosts: ["spotify.com"],
    canonicalHost: "open.spotify.com",
    handle: pathHandle("https://open.spotify.com/user/", /^[A-Za-z0-9._-]{1,64}$/),
  },
  soundcloud: {
    label: "SoundCloud",
    placeholder: "username",
    hosts: ["soundcloud.com"],
    canonicalHost: "soundcloud.com",
    handle: pathHandle("https://soundcloud.com/", /^[A-Za-z0-9_-]{1,50}$/),
  },
  bandcamp: {
    label: "Bandcamp",
    placeholder: "username",
    hosts: ["bandcamp.com"],
    handle: subdomainHandle("bandcamp.com", /^[A-Za-z0-9-]{1,63}$/),
  },
  vimeo: {
    label: "Vimeo",
    placeholder: "username",
    hosts: ["vimeo.com"],
    canonicalHost: "vimeo.com",
    handle: pathHandle("https://vimeo.com/", /^[A-Za-z0-9_-]{1,50}$/),
  },
  github: {
    label: "GitHub",
    placeholder: "username",
    hosts: ["github.com"],
    canonicalHost: "github.com",
    handle: pathHandle("https://github.com/", /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/),
  },
  gitlab: {
    label: "GitLab",
    placeholder: "username",
    hosts: ["gitlab.com"],
    canonicalHost: "gitlab.com",
    handle: pathHandle("https://gitlab.com/", /^[A-Za-z0-9_.-]{2,100}$/),
  },
  stackoverflow: {
    label: "Stack Overflow",
    placeholder: "123456",
    hosts: ["stackoverflow.com"],
    canonicalHost: "stackoverflow.com",
    handle: pathHandle("https://stackoverflow.com/users/", /^\d+$/),
  },
  devto: {
    label: "Dev.to",
    placeholder: "username",
    hosts: ["dev.to"],
    canonicalHost: "dev.to",
    handle: pathHandle("https://dev.to/", /^[A-Za-z0-9_]{1,50}$/),
  },
  medium: {
    label: "Medium",
    placeholder: "username",
    hosts: ["medium.com"],
    canonicalHost: "medium.com",
    handle: pathHandle("https://medium.com/@", /^[A-Za-z0-9._-]{1,50}$/),
  },
  substack: {
    label: "Substack",
    placeholder: "username",
    hosts: ["substack.com"],
    handle: subdomainHandle("substack.com", /^[A-Za-z0-9-]{1,63}$/),
  },
  codepen: {
    label: "CodePen",
    placeholder: "username",
    hosts: ["codepen.io"],
    canonicalHost: "codepen.io",
    handle: pathHandle("https://codepen.io/", /^[A-Za-z0-9_-]{1,50}$/),
  },
  behance: {
    label: "Behance",
    placeholder: "username",
    hosts: ["behance.net"],
    canonicalHost: "www.behance.net",
    handle: pathHandle("https://www.behance.net/", /^[A-Za-z0-9_-]{1,50}$/),
  },
  dribbble: {
    label: "Dribbble",
    placeholder: "username",
    hosts: ["dribbble.com"],
    canonicalHost: "dribbble.com",
    handle: pathHandle("https://dribbble.com/", /^[A-Za-z0-9_-]{1,50}$/),
  },
  figma: {
    label: "Figma",
    placeholder: "username",
    hosts: ["figma.com"],
    canonicalHost: "www.figma.com",
    handle: pathHandle("https://www.figma.com/@", /^[A-Za-z0-9._-]{1,50}$/),
  },
  itch: {
    label: "itch.io",
    placeholder: "username",
    hosts: ["itch.io"],
    handle: subdomainHandle("itch.io", /^[A-Za-z0-9_-]{1,63}$/),
  },
  steam: {
    label: "Steam",
    placeholder: "username",
    hosts: ["steamcommunity.com"],
    canonicalHost: "steamcommunity.com",
    handle: pathHandle("https://steamcommunity.com/id/", /^[A-Za-z0-9_-]{2,64}$/),
  },
  patreon: {
    label: "Patreon",
    placeholder: "username",
    hosts: ["patreon.com"],
    canonicalHost: "www.patreon.com",
    handle: pathHandle("https://www.patreon.com/", /^[A-Za-z0-9_-]{1,50}$/),
  },
  kofi: {
    label: "Ko-fi",
    placeholder: "username",
    hosts: ["ko-fi.com"],
    canonicalHost: "ko-fi.com",
    handle: pathHandle("https://ko-fi.com/", /^[A-Za-z0-9_-]{1,50}$/),
  },
  buymeacoffee: {
    label: "Buy Me a Coffee",
    placeholder: "username",
    hosts: ["buymeacoffee.com"],
    canonicalHost: "www.buymeacoffee.com",
    handle: pathHandle("https://www.buymeacoffee.com/", /^[A-Za-z0-9_-]{1,50}$/),
  },
  linktree: {
    label: "Linktree",
    placeholder: "username",
    hosts: ["linktr.ee"],
    canonicalHost: "linktr.ee",
    handle: pathHandle("https://linktr.ee/", /^[A-Za-z0-9._-]{1,50}$/),
  },
};

export const PROFILE_SOCIAL_PLATFORM_HOSTS = Object.fromEntries(
  PROFILE_SOCIAL_PLATFORMS.map((platform) => [
    platform,
    PROFILE_SOCIAL_PLATFORM_CONFIG[platform].hosts,
  ]),
) as Record<ProfileSocialPlatform, readonly string[]>;
