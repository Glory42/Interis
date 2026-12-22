import type { ProfileSocialPlatform } from "@/types/api";

type HostMappedPlatform = Exclude<ProfileSocialPlatform, "website" | "mastodon">;

// Kept in sync with the API's SOCIAL_PLATFORM_CONFIG hosts so every detected
// platform passes backend validation.
const PLATFORM_HOSTS: Record<HostMappedPlatform, readonly string[]> = {
  instagram: ["instagram.com"],
  x: ["x.com", "twitter.com"],
  threads: ["threads.com", "threads.net"],
  bluesky: ["bsky.app"],
  facebook: ["facebook.com", "fb.com"],
  linkedin: ["linkedin.com"],
  tiktok: ["tiktok.com"],
  youtube: ["youtube.com"],
  twitch: ["twitch.tv"],
  reddit: ["reddit.com"],
  snapchat: ["snapchat.com"],
  pinterest: ["pinterest.com"],
  tumblr: ["tumblr.com"],
  discord: ["discord.com", "discord.gg", "discordapp.com"],
  telegram: ["t.me", "telegram.me"],
  whatsapp: ["wa.me", "whatsapp.com"],
  letterboxd: ["letterboxd.com"],
  imdb: ["imdb.com"],
  trakt: ["trakt.tv"],
  goodreads: ["goodreads.com"],
  storygraph: ["thestorygraph.com"],
  lastfm: ["last.fm"],
  spotify: ["spotify.com"],
  soundcloud: ["soundcloud.com"],
  bandcamp: ["bandcamp.com"],
  vimeo: ["vimeo.com"],
  github: ["github.com"],
  gitlab: ["gitlab.com"],
  stackoverflow: ["stackoverflow.com"],
  devto: ["dev.to"],
  medium: ["medium.com"],
  substack: ["substack.com"],
  codepen: ["codepen.io"],
  behance: ["behance.net"],
  dribbble: ["dribbble.com"],
  figma: ["figma.com"],
  itch: ["itch.io"],
  steam: ["steamcommunity.com"],
  patreon: ["patreon.com"],
  kofi: ["ko-fi.com"],
  buymeacoffee: ["buymeacoffee.com"],
  linktree: ["linktr.ee"],
};

const HOST_ENTRIES = Object.entries(PLATFORM_HOSTS).flatMap(
  ([platform, hosts]) =>
    hosts.map((host) => ({ platform: platform as HostMappedPlatform, host })),
);

const MAX_SOCIAL_LENGTH = 200;
const MASTODON_PATH_PATTERN = /^\/@[A-Za-z0-9_.-]+\/?$/;

export type SocialLinkDetection =
  | { ok: true; platform: ProfileSocialPlatform; url: string }
  | { ok: false; message: string };

const invalid = (message: string): SocialLinkDetection => ({
  ok: false,
  message,
});

const platformForHost = (host: string): HostMappedPlatform | null => {
  const match = HOST_ENTRIES.find(
    ({ host: candidate }) =>
      host === candidate || host.endsWith(`.${candidate}`),
  );
  return match?.platform ?? null;
};

export const detectSocialPlatformFromLink = (
  raw: string,
): SocialLinkDetection => {
  const value = raw.trim();
  if (value.length === 0 || value.length > MAX_SOCIAL_LENGTH) {
    return invalid("Paste a profile link, like https://instagram.com/yourname.");
  }

  if (/^[a-z][a-z0-9+.-]*:/i.test(value) && !/^https?:\/\//i.test(value)) {
    return invalid("Links must start with http:// or https://.");
  }

  const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return invalid("That doesn't look like a link. Paste your full profile URL.");
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  if (!host.includes(".")) {
    return invalid("That doesn't look like a link. Paste your full profile URL.");
  }

  const platform = platformForHost(host);
  const hasProfilePath = parsed.pathname !== "/" && parsed.pathname !== "";

  if (platform) {
    if (!hasProfilePath) {
      return invalid(
        `Paste your full profile link from that site, not just ${host}.`,
      );
    }
    return { ok: true, platform, url: parsed.toString() };
  }

  // Federated profiles live on arbitrary instances, usually at /@handle;
  // every other unrecognized link becomes the person's website.
  if (MASTODON_PATH_PATTERN.test(parsed.pathname)) {
    return { ok: true, platform: "mastodon", url: parsed.toString() };
  }

  return { ok: true, platform: "website", url: parsed.toString() };
};
