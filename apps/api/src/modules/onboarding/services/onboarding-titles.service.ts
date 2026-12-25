import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import { createTtlCache } from "../../../infrastructure/cache/ttl-cache.helper";
import {
  loadMediaOverlays,
  localizeTitleValue,
} from "../../media/helpers/media-nested-localization.helper";
import { FilmsService } from "../../films/films.service";
import { TvService } from "../../tv/tv.service";
import {
  ONBOARDING_MAX_TITLES,
  ONBOARDING_STAPLE_FILMS,
  ONBOARDING_STAPLE_SERIES,
  ONBOARDING_STAPLES_CACHE_TTL_MS,
} from "../constants/onboarding.constants";
import { interleaveTitles } from "../helpers/onboarding-titles.helper";
import { OnboardingRepository } from "../repositories/onboarding.repository";
import type { OnboardingTitle } from "../types/onboarding.types";

// The same for every viewer, so one read per TTL serves every new account.
const getCachedStaples = createTtlCache(
  () =>
    Promise.all([
      OnboardingRepository.findStapleFilms(ONBOARDING_STAPLE_FILMS),
      OnboardingRepository.findStapleSeries(ONBOARDING_STAPLE_SERIES),
    ]),
  { ttlMs: ONBOARDING_STAPLES_CACHE_TTL_MS, keyFn: () => "staples" },
);

// A TMDB outage only thins the grid; the staples still render.
const trendingFilms = async (locale: Locale): Promise<OnboardingTitle[]> => {
  const rows = await FilmsService.getTrending(locale).catch(() => []);
  return rows.map((row) => ({
    mediaType: "movie",
    tmdbId: row.tmdbId,
    title: row.title,
    posterPath: row.posterPath,
    year: row.releaseYear,
    translationFallback: Boolean(row.translationFallback),
  }));
};

const trendingSeries = async (locale: Locale): Promise<OnboardingTitle[]> => {
  const rows = await TvService.getTrending(locale).catch(() => []);
  return rows.map((row) => ({
    mediaType: "tv",
    tmdbId: row.tmdbId,
    title: row.title,
    posterPath: row.posterPath,
    year: row.firstAirYear,
    translationFallback: Boolean(row.translationFallback),
  }));
};

const localizeStaples = async (
  titles: OnboardingTitle[],
  locale: Locale,
): Promise<OnboardingTitle[]> => {
  const overlays = await loadMediaOverlays(
    locale,
    titles.map((title) => ({ mediaType: title.mediaType, tmdbId: title.tmdbId })),
  );
  return titles.map((title) => {
    const localized = localizeTitleValue({
      locale,
      overlays,
      mediaType: title.mediaType,
      tmdbId: title.tmdbId,
      title: title.title,
    });
    return {
      ...title,
      title: localized.title ?? title.title,
      translationFallback: localized.translationFallback,
    };
  });
};

export class OnboardingTitlesService {
  static async getTitles(locale: Locale = DEFAULT_LOCALE): Promise<OnboardingTitle[]> {
    const localizedStaples = getCachedStaples().then(async ([films, series]) => {
      const [stapleFilms, stapleSeries] = await Promise.all([
        localizeStaples(films, locale),
        localizeStaples(series, locale),
      ]);
      return [stapleFilms, stapleSeries] as const;
    });
    const [films, series, [stapleFilms, stapleSeries]] = await Promise.all([
      trendingFilms(locale),
      trendingSeries(locale),
      localizedStaples,
    ]);
    return interleaveTitles([stapleFilms, films, stapleSeries, series], ONBOARDING_MAX_TITLES);
  }
}
