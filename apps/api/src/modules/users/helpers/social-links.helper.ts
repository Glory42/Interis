import {
  PROFILE_SOCIAL_PLATFORMS,
  type ProfileSocialPlatform,
  type ProfileSocials,
  type ProfileSocialsInput,
} from "@interis/contracts";
import { BadRequestError } from "../../../commons/errors/app-error";
import { SOCIAL_PLATFORM_CONFIG } from "../constants/socials.constants";

const invalidSocialError = (platform: ProfileSocialPlatform): BadRequestError => {
  const { label } = SOCIAL_PLATFORM_CONFIG[platform];
  return new BadRequestError(`Enter a valid ${label} handle or profile link`);
};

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
  const config = SOCIAL_PLATFORM_CONFIG[platform];
  const handle = value.replace(/^@+/, "");
  if (!config.handle?.pattern.test(handle)) {
    throw invalidSocialError(platform);
  }

  return config.handle.toUrl(handle);
};

const hostMatches = (
  host: string,
  hosts?: readonly string[],
): boolean =>
  hosts?.some((allowed) => host === allowed || host.endsWith(`.${allowed}`)) ?? false;

const normalizeUrl = (platform: ProfileSocialPlatform, value: string): string => {
  const config = SOCIAL_PLATFORM_CONFIG[platform];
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

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");

  if (config.anyHost) {
    if (!host.includes(".")) {
      throw invalidSocialError(platform);
    }
  } else if (!hostMatches(host, config.hosts)) {
    throw new BadRequestError(
      `${config.label} link must point to ${config.label}`,
    );
  }

  if (platform !== "website" && (parsed.pathname === "/" || parsed.pathname === "")) {
    throw new BadRequestError(
      `Enter your ${config.label} profile link or handle`,
    );
  }

  const protocol = platform === "website" ? parsed.protocol : "https:";
  const outputHost = config.canonicalHost ?? parsed.hostname.toLowerCase();
  const pathname = parsed.pathname.replace(/\/+$/, "");
  const suffix =
    platform === "website" ? `${pathname}${parsed.search}${parsed.hash}` : pathname;

  return `${protocol}//${outputHost}${suffix}`;
};

export const normalizeSocialValue = (
  platform: ProfileSocialPlatform,
  raw: string,
): string | null => {
  const value = raw.trim();
  if (value.length === 0) {
    return null;
  }

  const config = SOCIAL_PLATFORM_CONFIG[platform];
  if (platform === "website" || looksLikeLink(value, config.hosts)) {
    return normalizeUrl(platform, value);
  }

  return normalizeHandle(platform, value);
};

// A patch leaves omitted platforms untouched; blank values remove the link.
export const buildUpdatedSocials = (
  existing: ProfileSocials,
  patch: ProfileSocialsInput,
): ProfileSocials => {
  const next: ProfileSocials = {};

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
