import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";

// English is the canonical fallback; Turkish gets localized generated labels.
export const episodeFallbackName = (
  episodeNumber: number,
  locale: Locale = DEFAULT_LOCALE,
): string => (locale === "tr" ? `Bölüm ${episodeNumber}` : `Episode ${episodeNumber}`);

export const seasonFallbackName = (
  seasonNumber: number,
  locale: Locale = DEFAULT_LOCALE,
): string => (locale === "tr" ? `Sezon ${seasonNumber}` : `Season ${seasonNumber}`);

export const episodeRuntimeLabel = (
  runtimeMinutes: number,
  locale: Locale = DEFAULT_LOCALE,
): string => (locale === "tr" ? `${runtimeMinutes} dk` : `${runtimeMinutes} min`);
