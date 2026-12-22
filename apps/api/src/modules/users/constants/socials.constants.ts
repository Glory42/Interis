import {
  PROFILE_SOCIAL_PLATFORM_HOSTS as PLATFORM_HOSTS,
  type ProfileSocialPlatform,
} from "@interis/contracts";

export type SocialHandleConfig = {
  pattern: RegExp;
  toUrl: (handle: string) => string;
};

export type SocialPlatformConfig = {
  label: string;
  hosts?: readonly string[];
  canonicalHost?: string;
  anyHost?: boolean;
  handle?: SocialHandleConfig;
};

const pathHandle = (
  baseUrl: string,
  pattern: RegExp,
): SocialHandleConfig => ({
  pattern,
  toUrl: (handle) => `${baseUrl}${handle}`,
});

const subdomainHandle = (
  domain: string,
  pattern: RegExp,
): SocialHandleConfig => ({
  pattern,
  toUrl: (handle) => `https://${handle}.${domain}`,
});

const MASTODON_HANDLE_PATTERN = /^[A-Za-z0-9_]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export const SOCIAL_PLATFORM_CONFIG: Record<ProfileSocialPlatform, SocialPlatformConfig> = {
  website: { label: "Website", anyHost: true },
  instagram: {
    label: "Instagram",
    hosts: PLATFORM_HOSTS.instagram,
    canonicalHost: "www.instagram.com",
    handle: pathHandle("https://www.instagram.com/", /^[A-Za-z0-9._]{1,30}$/),
  },
  x: {
    label: "X",
    hosts: PLATFORM_HOSTS.x,
    canonicalHost: "x.com",
    handle: pathHandle("https://x.com/", /^[A-Za-z0-9_]{1,15}$/),
  },
  threads: {
    label: "Threads",
    hosts: PLATFORM_HOSTS.threads,
    canonicalHost: "www.threads.com",
    handle: pathHandle("https://www.threads.com/@", /^[A-Za-z0-9._]{1,30}$/),
  },
  bluesky: {
    label: "Bluesky",
    hosts: PLATFORM_HOSTS.bluesky,
    canonicalHost: "bsky.app",
    handle: pathHandle("https://bsky.app/profile/", /^[A-Za-z0-9.-]{3,253}$/),
  },
  mastodon: {
    label: "Mastodon",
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
    hosts: PLATFORM_HOSTS.facebook,
    canonicalHost: "www.facebook.com",
    handle: pathHandle("https://www.facebook.com/", /^[A-Za-z0-9.]{1,50}$/),
  },
  linkedin: {
    label: "LinkedIn",
    hosts: PLATFORM_HOSTS.linkedin,
    canonicalHost: "www.linkedin.com",
    handle: pathHandle("https://www.linkedin.com/in/", /^[A-Za-z0-9_-]{2,100}$/),
  },
  tiktok: {
    label: "TikTok",
    hosts: PLATFORM_HOSTS.tiktok,
    canonicalHost: "www.tiktok.com",
    handle: pathHandle("https://www.tiktok.com/@", /^[A-Za-z0-9._]{2,24}$/),
  },
  youtube: {
    label: "YouTube",
    hosts: PLATFORM_HOSTS.youtube,
    canonicalHost: "www.youtube.com",
    handle: pathHandle("https://www.youtube.com/@", /^[A-Za-z0-9._-]{3,30}$/),
  },
  twitch: {
    label: "Twitch",
    hosts: PLATFORM_HOSTS.twitch,
    canonicalHost: "www.twitch.tv",
    handle: pathHandle("https://www.twitch.tv/", /^[A-Za-z0-9_]{3,25}$/),
  },
  reddit: {
    label: "Reddit",
    hosts: PLATFORM_HOSTS.reddit,
    canonicalHost: "www.reddit.com",
    handle: pathHandle("https://www.reddit.com/user/", /^[A-Za-z0-9_-]{3,20}$/),
  },
  snapchat: {
    label: "Snapchat",
    hosts: PLATFORM_HOSTS.snapchat,
    canonicalHost: "www.snapchat.com",
    handle: pathHandle("https://www.snapchat.com/add/", /^[A-Za-z0-9._-]{3,30}$/),
  },
  pinterest: {
    label: "Pinterest",
    hosts: PLATFORM_HOSTS.pinterest,
    canonicalHost: "www.pinterest.com",
    handle: pathHandle("https://www.pinterest.com/", /^[A-Za-z0-9._]{1,50}$/),
  },
  tumblr: {
    label: "Tumblr",
    hosts: PLATFORM_HOSTS.tumblr,
    handle: subdomainHandle("tumblr.com", /^[A-Za-z0-9-]{1,63}$/),
  },
  discord: {
    label: "Discord",
    hosts: PLATFORM_HOSTS.discord,
  },
  telegram: {
    label: "Telegram",
    hosts: PLATFORM_HOSTS.telegram,
    canonicalHost: "t.me",
    handle: pathHandle("https://t.me/", /^[A-Za-z0-9_]{5,32}$/),
  },
  whatsapp: {
    label: "WhatsApp",
    hosts: PLATFORM_HOSTS.whatsapp,
    handle: pathHandle("https://wa.me/", /^\d{7,15}$/),
  },
  letterboxd: {
    label: "Letterboxd",
    hosts: PLATFORM_HOSTS.letterboxd,
    canonicalHost: "letterboxd.com",
    handle: pathHandle("https://letterboxd.com/", /^[A-Za-z0-9_-]{1,40}$/),
  },
  imdb: {
    label: "IMDb",
    hosts: PLATFORM_HOSTS.imdb,
    canonicalHost: "www.imdb.com",
    handle: pathHandle("https://www.imdb.com/user/", /^ur\d+$/i),
  },
  trakt: {
    label: "Trakt",
    hosts: PLATFORM_HOSTS.trakt,
    canonicalHost: "trakt.tv",
    handle: pathHandle("https://trakt.tv/users/", /^[A-Za-z0-9._-]{1,50}$/),
  },
  goodreads: {
    label: "Goodreads",
    hosts: PLATFORM_HOSTS.goodreads,
    canonicalHost: "www.goodreads.com",
    handle: pathHandle("https://www.goodreads.com/user/show/", /^\d+$/),
  },
  storygraph: {
    label: "StoryGraph",
    hosts: PLATFORM_HOSTS.storygraph,
    canonicalHost: "app.thestorygraph.com",
    handle: pathHandle(
      "https://app.thestorygraph.com/profile/",
      /^[A-Za-z0-9._-]{1,50}$/,
    ),
  },
  lastfm: {
    label: "Last.fm",
    hosts: PLATFORM_HOSTS.lastfm,
    canonicalHost: "www.last.fm",
    handle: pathHandle("https://www.last.fm/user/", /^[A-Za-z0-9_-]{2,32}$/),
  },
  spotify: {
    label: "Spotify",
    hosts: PLATFORM_HOSTS.spotify,
    canonicalHost: "open.spotify.com",
    handle: pathHandle("https://open.spotify.com/user/", /^[A-Za-z0-9._-]{1,64}$/),
  },
  soundcloud: {
    label: "SoundCloud",
    hosts: PLATFORM_HOSTS.soundcloud,
    canonicalHost: "soundcloud.com",
    handle: pathHandle("https://soundcloud.com/", /^[A-Za-z0-9_-]{1,50}$/),
  },
  bandcamp: {
    label: "Bandcamp",
    hosts: PLATFORM_HOSTS.bandcamp,
    handle: subdomainHandle("bandcamp.com", /^[A-Za-z0-9-]{1,63}$/),
  },
  vimeo: {
    label: "Vimeo",
    hosts: PLATFORM_HOSTS.vimeo,
    canonicalHost: "vimeo.com",
    handle: pathHandle("https://vimeo.com/", /^[A-Za-z0-9_-]{1,50}$/),
  },
  github: {
    label: "GitHub",
    hosts: PLATFORM_HOSTS.github,
    canonicalHost: "github.com",
    handle: pathHandle(
      "https://github.com/",
      /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/,
    ),
  },
  gitlab: {
    label: "GitLab",
    hosts: PLATFORM_HOSTS.gitlab,
    canonicalHost: "gitlab.com",
    handle: pathHandle("https://gitlab.com/", /^[A-Za-z0-9_.-]{2,100}$/),
  },
  stackoverflow: {
    label: "Stack Overflow",
    hosts: PLATFORM_HOSTS.stackoverflow,
    canonicalHost: "stackoverflow.com",
    handle: pathHandle("https://stackoverflow.com/users/", /^\d+$/),
  },
  devto: {
    label: "Dev.to",
    hosts: PLATFORM_HOSTS.devto,
    canonicalHost: "dev.to",
    handle: pathHandle("https://dev.to/", /^[A-Za-z0-9_]{1,50}$/),
  },
  medium: {
    label: "Medium",
    hosts: PLATFORM_HOSTS.medium,
    canonicalHost: "medium.com",
    handle: pathHandle("https://medium.com/@", /^[A-Za-z0-9._-]{1,50}$/),
  },
  substack: {
    label: "Substack",
    hosts: PLATFORM_HOSTS.substack,
    handle: subdomainHandle("substack.com", /^[A-Za-z0-9-]{1,63}$/),
  },
  codepen: {
    label: "CodePen",
    hosts: PLATFORM_HOSTS.codepen,
    canonicalHost: "codepen.io",
    handle: pathHandle("https://codepen.io/", /^[A-Za-z0-9_-]{1,50}$/),
  },
  behance: {
    label: "Behance",
    hosts: PLATFORM_HOSTS.behance,
    canonicalHost: "www.behance.net",
    handle: pathHandle("https://www.behance.net/", /^[A-Za-z0-9_-]{1,50}$/),
  },
  dribbble: {
    label: "Dribbble",
    hosts: PLATFORM_HOSTS.dribbble,
    canonicalHost: "dribbble.com",
    handle: pathHandle("https://dribbble.com/", /^[A-Za-z0-9_-]{1,50}$/),
  },
  figma: {
    label: "Figma",
    hosts: PLATFORM_HOSTS.figma,
    canonicalHost: "www.figma.com",
    handle: pathHandle("https://www.figma.com/@", /^[A-Za-z0-9._-]{1,50}$/),
  },
  itch: {
    label: "itch.io",
    hosts: PLATFORM_HOSTS.itch,
    handle: subdomainHandle("itch.io", /^[A-Za-z0-9_-]{1,63}$/),
  },
  steam: {
    label: "Steam",
    hosts: PLATFORM_HOSTS.steam,
    canonicalHost: "steamcommunity.com",
    handle: pathHandle("https://steamcommunity.com/id/", /^[A-Za-z0-9_-]{2,64}$/),
  },
  patreon: {
    label: "Patreon",
    hosts: PLATFORM_HOSTS.patreon,
    canonicalHost: "www.patreon.com",
    handle: pathHandle("https://www.patreon.com/", /^[A-Za-z0-9_-]{1,50}$/),
  },
  kofi: {
    label: "Ko-fi",
    hosts: PLATFORM_HOSTS.kofi,
    canonicalHost: "ko-fi.com",
    handle: pathHandle("https://ko-fi.com/", /^[A-Za-z0-9_-]{1,50}$/),
  },
  buymeacoffee: {
    label: "Buy Me a Coffee",
    hosts: PLATFORM_HOSTS.buymeacoffee,
    canonicalHost: "www.buymeacoffee.com",
    handle: pathHandle(
      "https://www.buymeacoffee.com/",
      /^[A-Za-z0-9_-]{1,50}$/,
    ),
  },
  linktree: {
    label: "Linktree",
    hosts: PLATFORM_HOSTS.linktree,
    canonicalHost: "linktr.ee",
    handle: pathHandle("https://linktr.ee/", /^[A-Za-z0-9._-]{1,50}$/),
  },
};
