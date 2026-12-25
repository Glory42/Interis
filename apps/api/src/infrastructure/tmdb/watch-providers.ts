import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import { fetchTMDB } from "./base-client";
import { createCachedTmdbFetcher } from "./tmdb-cache.helper";
import { toTmdbLanguage } from "./tmdb-locale.helper";
import {
  TMDBWatchProviderCatalogSchema,
  TMDBWatchProvidersSchema,
  type TMDBWatchProvider,
  type TMDBWatchProviders,
} from "./dto/watch-providers-response.dto";

export type {
  TMDBWatchProvider,
  TMDBWatchProviders,
  TMDBWatchProvidersRegion,
} from "./dto/watch-providers-response.dto";

type ProviderMediaType = "movie" | "tv";

// Availability changes rarely; one all-regions response per title serves every region.
const WATCH_PROVIDERS_CACHE_TTL_MS = 12 * 60 * 60 * 1000;

const fetchWatchProviders = async (path: string): Promise<TMDBWatchProviders> => {
  try {
    return TMDBWatchProvidersSchema.parse(await fetchTMDB(path));
  } catch (error) {
    // An id TMDB doesn't know has no providers anywhere.
    if (error instanceof Error && error.message.startsWith("TMDB Error: 404")) {
      return { results: {} };
    }
    throw error;
  }
};

// TMDB's per-title watch-providers endpoint can return English provider names;
// the localized catalog (one cached request per media type + locale) maps ids to
// localized names with the per-title value as fallback.
const loadProviderNameCatalog = createCachedTmdbFetcher(
  async (
    mediaType: ProviderMediaType,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<Map<number, string>> => {
    const data = await fetchTMDB(
      `/watch/providers/${mediaType}?language=${encodeURIComponent(toTmdbLanguage(locale))}`,
    );
    const parsed = TMDBWatchProviderCatalogSchema.parse(data);
    return new Map(parsed.results.map((provider) => [provider.provider_id, provider.provider_name]));
  },
  {
    ttlMs: WATCH_PROVIDERS_CACHE_TTL_MS,
    keyFn: (mediaType: ProviderMediaType, locale: Locale = DEFAULT_LOCALE) =>
      `${mediaType}:${locale}`,
  },
);

const localizeProviderGroup = (
  providers: TMDBWatchProvider[],
  names: Map<number, string>,
): TMDBWatchProvider[] =>
  providers.map((provider) => {
    const localizedName = names.get(provider.provider_id);
    return localizedName ? { ...provider, provider_name: localizedName } : provider;
  });

const applyProviderNames = (
  response: TMDBWatchProviders,
  names: Map<number, string>,
): TMDBWatchProviders => {
  const results: TMDBWatchProviders["results"] = {};
  for (const [regionCode, region] of Object.entries(response.results)) {
    results[regionCode] = {
      ...region,
      flatrate: localizeProviderGroup(region.flatrate, names),
      free: localizeProviderGroup(region.free, names),
      ads: localizeProviderGroup(region.ads, names),
      rent: localizeProviderGroup(region.rent, names),
      buy: localizeProviderGroup(region.buy, names),
    };
  }
  return { ...response, results };
};

const fetchLocalizedWatchProviders = async (
  mediaType: ProviderMediaType,
  tmdbId: number,
  locale: Locale,
): Promise<TMDBWatchProviders> => {
  if (locale === DEFAULT_LOCALE) {
    return fetchWatchProviders(`/${mediaType}/${tmdbId}/watch/providers`);
  }

  const [response, providerNames] = await Promise.all([
    fetchWatchProviders(
      `/${mediaType}/${tmdbId}/watch/providers?language=${encodeURIComponent(toTmdbLanguage(locale))}`,
    ),
    loadProviderNameCatalog(mediaType, locale).catch(() => null),
  ]);
  return providerNames ? applyProviderNames(response, providerNames) : response;
};

export const getFilmWatchProviders = createCachedTmdbFetcher(
  (tmdbId: number, locale: Locale = DEFAULT_LOCALE) =>
    fetchLocalizedWatchProviders("movie", tmdbId, locale),
  {
    ttlMs: WATCH_PROVIDERS_CACHE_TTL_MS,
    keyFn: (tmdbId: number, locale: Locale = DEFAULT_LOCALE) => `${tmdbId}:${locale}`,
  },
);

export const getSeriesWatchProviders = createCachedTmdbFetcher(
  (tmdbId: number, locale: Locale = DEFAULT_LOCALE) =>
    fetchLocalizedWatchProviders("tv", tmdbId, locale),
  {
    ttlMs: WATCH_PROVIDERS_CACHE_TTL_MS,
    keyFn: (tmdbId: number, locale: Locale = DEFAULT_LOCALE) => `${tmdbId}:${locale}`,
  },
);
