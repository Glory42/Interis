import {
  PROFILE_SOCIAL_PLATFORMS,
  PROFILE_SOCIAL_PLATFORM_CONFIG,
  type ProfileSocialPlatform,
} from "./profile-social-catalog";

export * from "./profile-social-catalog";

export type ProfileSocialValues = Partial<Record<ProfileSocialPlatform, string>>;

export type SocialLinkErrorCode =
  | "invalidHandle"
  | "wrongHost"
  | "profileLinkOrHandle"
  | "pasteProfileLink"
  | "httpScheme"
  | "invalidLink"
  | "fullProfileLink"
  | "invalidProfile";

type SocialLinkErrorDetails = {
  platform?: ProfileSocialPlatform;
  host?: string;
};

export class SocialLinkValidationError extends Error {
  readonly code: SocialLinkErrorCode;
  readonly platform?: ProfileSocialPlatform;
  readonly host?: string;

  constructor(code: SocialLinkErrorCode, message: string, details: SocialLinkErrorDetails = {}) {
    super(message);
    this.name = "SocialLinkValidationError";
    this.code = code;
    this.platform = details.platform;
    this.host = details.host;
  }
}

const invalidSocialError = (platform: ProfileSocialPlatform): SocialLinkValidationError => {
  const { label } = PROFILE_SOCIAL_PLATFORM_CONFIG[platform];
  return new SocialLinkValidationError(
    "invalidHandle",
    `Enter a valid ${label} handle or profile link`,
    { platform },
  );
};

const hostMatches = (host: string, hosts?: readonly string[]): boolean =>
  hosts?.some((allowed) => host === allowed || host.endsWith(`.${allowed}`)) ?? false;

const looksLikeLink = (value: string, hosts?: readonly string[]): boolean => {
  const lower = value.toLowerCase();
  return (
    /^https?:\/\//i.test(value) ||
    /^[a-z][a-z0-9+.-]*:/i.test(value) ||
    value.includes("/") ||
    lower.startsWith("www.") ||
    (hosts?.some((host) => lower === host || lower === `www.${host}`) ?? false)
  );
};

const normalizeHandle = (platform: ProfileSocialPlatform, value: string): string => {
  const config = PROFILE_SOCIAL_PLATFORM_CONFIG[platform];
  const handle = value.replace(/^@+/, "");
  if (!config.handle?.pattern.test(handle)) {
    throw invalidSocialError(platform);
  }
  return config.handle.toUrl(handle);
};

const normalizeParsedUrl = (platform: ProfileSocialPlatform, parsed: URL): string => {
  const config = PROFILE_SOCIAL_PLATFORM_CONFIG[platform];
  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");

  if (config.anyHost) {
    if (!host.includes(".")) {
      throw invalidSocialError(platform);
    }
  } else if (!hostMatches(host, config.hosts)) {
    throw new SocialLinkValidationError(
      "wrongHost",
      `${config.label} link must point to ${config.label}`,
      { platform },
    );
  }

  if (platform !== "website" && (parsed.pathname === "/" || parsed.pathname === "")) {
    throw new SocialLinkValidationError(
      "profileLinkOrHandle",
      `Enter your ${config.label} profile link or handle`,
      { platform },
    );
  }

  const protocol = platform === "website" ? parsed.protocol : "https:";
  const outputHost = config.canonicalHost ?? parsed.hostname.toLowerCase();
  const pathname = parsed.pathname.replace(/\/+$/, "");
  const suffix =
    platform === "website" ? `${pathname}${parsed.search}${parsed.hash}` : pathname;

  return `${protocol}//${outputHost}${suffix}`;
};

const normalizeUrl = (platform: ProfileSocialPlatform, value: string): string => {
  const hasHttpScheme = /^https?:\/\//i.test(value);
  if (!hasHttpScheme && /^[a-z][a-z0-9+.-]*:/i.test(value)) {
    throw invalidSocialError(platform);
  }

  const candidate = hasHttpScheme ? value : `https://${value}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    throw invalidSocialError(platform);
  }

  if (parsed.username || parsed.password) {
    throw invalidSocialError(platform);
  }

  return normalizeParsedUrl(platform, parsed);
};

// Blank values clear the platform; handles and profile URLs both normalize to a
// canonical URL. Throws SocialLinkValidationError with a user-facing message.
export const normalizeSocialValue = (
  platform: ProfileSocialPlatform,
  raw: string,
): string | null => {
  const value = raw.trim();
  if (value.length === 0) {
    return null;
  }

  const config = PROFILE_SOCIAL_PLATFORM_CONFIG[platform];
  if (platform === "website" || looksLikeLink(value, config.hosts)) {
    return normalizeUrl(platform, value);
  }

  return normalizeHandle(platform, value);
};

// A patch leaves omitted platforms untouched; blank values remove the link.
export const buildUpdatedSocials = (
  existing: ProfileSocialValues,
  patch: ProfileSocialValues,
): ProfileSocialValues => {
  const next: ProfileSocialValues = {};

  for (const platform of PROFILE_SOCIAL_PLATFORMS) {
    const current = existing[platform];
    if (current !== undefined) {
      next[platform] = current;
    }
  }

  for (const platform of PROFILE_SOCIAL_PLATFORMS) {
    const raw = patch[platform];
    if (raw === undefined) {
      continue;
    }

    const normalized = normalizeSocialValue(platform, raw);
    if (normalized === null) {
      delete next[platform];
    } else {
      next[platform] = normalized;
    }
  }

  return next;
};

// What changed between the saved profile and the form draft; blank clears.
export const buildSocialsPatch = (
  existing: ProfileSocialValues | null | undefined,
  draft: ProfileSocialValues,
): ProfileSocialValues => {
  const patch: ProfileSocialValues = {};
  for (const platform of PROFILE_SOCIAL_PLATFORMS) {
    const nextValue = (draft[platform] ?? "").trim();
    const currentValue = existing?.[platform] ?? "";
    if (nextValue !== currentValue) {
      patch[platform] = nextValue;
    }
  }
  return patch;
};

const MAX_SOCIAL_LENGTH = 200;
const MASTODON_PATH_PATTERN = /^\/@[A-Za-z0-9_.-]+\/?$/;

const HOST_ENTRIES = PROFILE_SOCIAL_PLATFORMS.flatMap((platform) =>
  PROFILE_SOCIAL_PLATFORM_CONFIG[platform].hosts.map((host) => ({ platform, host })),
);

export type SocialLinkDetection =
  | { ok: true; platform: ProfileSocialPlatform; url: string }
  | {
      ok: false;
      code: SocialLinkErrorCode;
      message: string;
      platform?: ProfileSocialPlatform;
      host?: string;
    };

const invalid = (
  code: SocialLinkErrorCode,
  message: string,
  details: SocialLinkErrorDetails = {},
): SocialLinkDetection => ({
  ok: false,
  code,
  message,
  ...details,
});

const invalidFromError = (error: unknown): SocialLinkDetection =>
  error instanceof SocialLinkValidationError
    ? invalid(error.code, error.message, { platform: error.platform, host: error.host })
    : invalid("invalidProfile", "That link is not a valid profile.");

const platformForHost = (host: string): ProfileSocialPlatform | null => {
  const match = HOST_ENTRIES.find(
    ({ host: candidate }) => host === candidate || host.endsWith(`.${candidate}`),
  );
  return match?.platform ?? null;
};

export const detectSocialPlatformFromLink = (raw: string): SocialLinkDetection => {
  const value = raw.trim();
  if (value.length === 0 || value.length > MAX_SOCIAL_LENGTH) {
    return invalid("pasteProfileLink", "Paste a profile link, like https://instagram.com/yourname.");
  }

  if (/^[a-z][a-z0-9+.-]*:/i.test(value) && !/^https?:\/\//i.test(value)) {
    return invalid("httpScheme", "Links must start with http:// or https://.");
  }

  const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;

  let parsed: URL;
  try {
    parsed = new URL(candidate);
  } catch {
    return invalid("invalidLink", "That doesn't look like a link. Paste your full profile URL.");
  }

  if (parsed.username || parsed.password) {
    return invalid("invalidLink", "That doesn't look like a link. Paste your full profile URL.");
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  if (!host.includes(".")) {
    return invalid("invalidLink", "That doesn't look like a link. Paste your full profile URL.");
  }

  const platform = platformForHost(host);
  const hasProfilePath = parsed.pathname !== "/" && parsed.pathname !== "";

  if (platform) {
    if (!hasProfilePath) {
      return invalid(
        "fullProfileLink",
        `Paste your full profile link from that site, not just ${host}.`,
        { platform, host },
      );
    }
    try {
      return { ok: true, platform, url: normalizeParsedUrl(platform, parsed) };
    } catch (error) {
      return invalidFromError(error);
    }
  }

  // Federated profiles live on arbitrary instances, usually at /@handle;
  // every other unrecognized link becomes the person's website.
  const resolvedPlatform: ProfileSocialPlatform = MASTODON_PATH_PATTERN.test(parsed.pathname)
    ? "mastodon"
    : "website";
  try {
    return { ok: true, platform: resolvedPlatform, url: normalizeParsedUrl(resolvedPlatform, parsed) };
  } catch (error) {
    return invalidFromError(error);
  }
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

export const socialDisplay = (platform: ProfileSocialPlatform, url: URL): string => {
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

export type ProfileSocialLinkSummary = {
  platform: ProfileSocialPlatform;
  label: string;
  url: string;
  display: string;
};

export const profileSocialLinks = (
  socials?: ProfileSocialValues | null,
): ProfileSocialLinkSummary[] => {
  if (!socials) {
    return [];
  }

  const links: ProfileSocialLinkSummary[] = [];
  for (const platform of PROFILE_SOCIAL_PLATFORMS) {
    const rawUrl = socials[platform];
    if (!rawUrl) {
      continue;
    }

    const parsed = parseHttpUrl(rawUrl);
    if (!parsed) {
      continue;
    }

    links.push({
      platform,
      label: PROFILE_SOCIAL_PLATFORM_CONFIG[platform].label,
      url: parsed.toString(),
      display: socialDisplay(platform, parsed),
    });
  }

  return links;
};
