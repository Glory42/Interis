import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import { toTmdbLanguage } from "./tmdb-locale.helper";

type Genre = {
  id: number;
  name: string;
};

type GenreCacheEntry<TGenre extends Genre> = {
  value: TGenre[];
  expiresAt: number;
};

// One bounded cache entry per locale; a failed localized lookup falls back to the
// English TMDB catalog so callers always have displayable genre names.
export const createLocaleGenreLoader = <TGenre extends Genre>(options: {
  ttlMs: number;
  fetchGenres: (language: string) => Promise<TGenre[]>;
}): ((locale?: Locale) => Promise<TGenre[]>) => {
  const cache = new Map<Locale, GenreCacheEntry<TGenre>>();

  const load = async (locale: Locale): Promise<TGenre[]> => {
    const now = Date.now();
    const cached = cache.get(locale);
    if (cached && cached.expiresAt > now) {
      return cached.value;
    }

    try {
      const value = await options.fetchGenres(toTmdbLanguage(locale));
      cache.set(locale, { value, expiresAt: now + options.ttlMs });
      return value;
    } catch (error) {
      if (locale === DEFAULT_LOCALE) {
        throw error;
      }

      const englishCached = cache.get(DEFAULT_LOCALE);
      if (englishCached && englishCached.expiresAt > now) {
        return englishCached.value;
      }

      const english = await options.fetchGenres(toTmdbLanguage(DEFAULT_LOCALE));
      cache.set(DEFAULT_LOCALE, { value: english, expiresAt: Date.now() + options.ttlMs });
      return english;
    }
  };

  return (locale: Locale = DEFAULT_LOCALE) => load(locale);
};
