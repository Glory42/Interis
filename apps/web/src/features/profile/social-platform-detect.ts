import {
  PROFILE_SOCIAL_PLATFORMS,
  PROFILE_SOCIAL_PLATFORM_HOSTS,
  type ProfileSocialPlatform,
} from "@/types/api";

// Fixed hosts come from the shared contracts map used by API validation.
const HOST_ENTRIES = PROFILE_SOCIAL_PLATFORMS.flatMap((platform) =>
  PROFILE_SOCIAL_PLATFORM_HOSTS[platform].map((host) => ({ platform, host })),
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

const platformForHost = (host: string): ProfileSocialPlatform | null => {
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

  if (parsed.username || parsed.password) {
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
