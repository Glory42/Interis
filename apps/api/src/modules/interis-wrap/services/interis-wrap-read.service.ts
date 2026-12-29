import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import { DIRECTOR_TITLES_MIN_WATCHES } from "@interis/core";
import {
  loadMediaOverlays,
  localizeTitleValue,
  type MediaOverlayMap,
} from "../../media/helpers/media-nested-localization.helper";
import type { MediaType } from "../../media/constants/media-type.constant";
import { MediaTranslationService } from "../../media/services/media-translation.service";
import { isSuspensionInEffect } from "../../../commons/auth/suspension.helper";
import { createTtlCache } from "../../../infrastructure/cache/ttl-cache.helper";
import { WatchGoalsService } from "../../watch-goals/watch-goals.service";
import { INTERIS_WRAP_MIN_YEAR, currentInterisWrapYear } from "../dto/interis-wrap.dto";
import {
  busiestDayOf,
  busiestMonthOf,
  depthFor,
  fillMonths,
  pre1980ShareOf,
  localizeMostLikedTitle,
  roundedRatings,
  toMostLikedReview,
  toSpotlightReview,
  totalsWithHours,
  viewingAgeOf,
} from "../helpers/interis-wrap-assemble.helper";
import { resolvePersona } from "../helpers/interis-wrap-persona.helper";
import { InterisWrapLogsRepository } from "../repositories/interis-wrap-logs.repository";
import { InterisWrapSocialRepository } from "../repositories/interis-wrap-social.repository";
import type { InterisWrap, InterisWrapOwner } from "../types/interis-wrap.types";

const OWNER_TTL_MS = 10 * 60 * 1000;
const CURRENT_YEAR_TTL_MS = 10 * 60 * 1000;
// A past year only changes when someone backdates a log or edits an old one.
const PAST_YEAR_TTL_MS = 6 * 60 * 60 * 1000;

// Null for an unknown user or one whose Suspension is in effect.
const findOwner = async (username: string): Promise<InterisWrapOwner | null> => {
  const row = await InterisWrapSocialRepository.findOwner(username);
  if (!row || isSuspensionInEffect({ isSuspended: row.isSuspended ?? false, suspendedUntil: row.suspendedUntil ?? null })) {
    return null;
  }
  return {
    userId: row.userId,
    username: row.username,
    displayName: row.displayUsername ?? row.username,
    avatarUrl: row.avatarUrl ?? null,
  };
};

// A fixed set of aggregate queries, run together; nothing is loaded row by row.
const loadYear = async (owner: InterisWrapOwner, year: number): Promise<InterisWrap> => {
  const [totals, calendar, highlights, taste, social, goal] = await Promise.all([
    InterisWrapLogsRepository.getTotals(owner.userId, year),
    InterisWrapLogsRepository.getCalendar(owner.userId, year),
    InterisWrapLogsRepository.getHighlights(owner.userId, year),
    InterisWrapLogsRepository.getTaste(owner.userId, year),
    InterisWrapSocialRepository.getSocial(owner.userId, year),
    WatchGoalsService.getYearResult(owner.userId, year),
  ]);

  const current = totalsWithHours(totals.current);
  const previous = totalsWithHours(totals.previous);
  const months = fillMonths(calendar.months);
  const thisYear = currentInterisWrapYear();
  const { userId: _userId, ...user } = owner;

  const depth = depthFor(current.logs);
  const topDirectors = taste.topDirectors.map((director) => ({
    director: director.director,
    count: director.count,
    slug: director.slug,
  }));
  const topDirector = taste.topDirectors[0];
  const directorTitles =
    topDirector && topDirector.count >= DIRECTOR_TITLES_MIN_WATCHES ? topDirector.titles : [];
  const ratings = roundedRatings(taste.averageRating, taste.ratedLogs, highlights.communityAverage);
  const busiestDay = busiestDayOf(calendar.days);
  const viewingAge = viewingAgeOf(taste.releaseYearMedian);
  const pre1980Share = pre1980ShareOf(taste.decades);
  const topFilm = highlights.topFilms[0]
    ? { ...highlights.topFilms[0], review: toSpotlightReview(highlights.topFilmReview) }
    : null;
  const topSeriesSpotlight = highlights.topSeries[0]
    ? { ...highlights.topSeries[0], review: null }
    : null;

  const persona = resolvePersona({
    depth,
    logs: current.logs,
    filmLogs: current.filmLogs,
    seriesLogs: current.seriesLogs,
    films: current.films,
    series: current.series,
    episodes: current.episodes,
    hoursWatched: current.hoursWatched,
    rewatchLogs: current.rewatchLogs,
    mostRewatchedLogCount: highlights.mostRewatched?.logCount ?? 0,
    averageRating: ratings.average,
    communityAverage: ratings.communityAverage,
    ratedLogs: ratings.ratedLogs,
    highRatings: highlights.highRatings,
    topGenres: taste.topGenres,
    topDirectors,
    decades: taste.decades,
    reviewCount: social.reviews,
    listsCreated: social.lists,
    longestStreakDays: calendar.streak?.days ?? 0,
    busiestDayCount: busiestDay?.count ?? 0,
    viewingAge,
    pre1980Share,
    distinctGenres: taste.distinctGenres,
    distinctDirectors: taste.distinctDirectors,
  });

  return {
    year,
    isPartialYear: year === thisYear,
    depth,
    user,
    totals: current,
    previousYear:
      previous.logs > 0 ? { films: previous.films, series: previous.series, hoursWatched: previous.hoursWatched } : null,
    months,
    busiestMonth: busiestMonthOf(months),
    busiestDay,
    logsPerDay: calendar.days,
    longestStreak: calendar.streak,
    firstWatch: highlights.firstWatch,
    lastWatch: highlights.lastWatch,
    topGenres: taste.topGenres,
    distinctGenres: taste.distinctGenres,
    topDirectors,
    directorTitles,
    distinctDirectors: taste.distinctDirectors,
    decades: taste.decades,
    viewingAge,
    pre1980Share,
    topRated: highlights.topRated,
    topFilms: highlights.topFilms,
    topSeries: highlights.topSeries,
    topFilm,
    topSeriesSpotlight,
    mostRewatched: highlights.mostRewatched,
    ratings,
    highRatings: highlights.highRatings,
    reviews: { count: social.reviews, mostLiked: toMostLikedReview(social.mostLikedReview) },
    listsCreated: social.lists,
    newFollowers: social.followers,
    goal,
    persona,
    posterPaths: highlights.posterPaths,
    availableYears: social.years.filter((available) => available >= INTERIS_WRAP_MIN_YEAR && available <= thisYear),
  };
};

const yearKey = (owner: InterisWrapOwner, year: number) => `${owner.userId}:${year}`;
const ownerCache = createTtlCache(findOwner, { ttlMs: OWNER_TTL_MS, maxEntries: 500 });
const currentYearCache = createTtlCache(loadYear, { keyFn: yearKey, ttlMs: CURRENT_YEAR_TTL_MS, maxEntries: 200 });
const pastYearCache = createTtlCache(loadYear, { keyFn: yearKey, ttlMs: PAST_YEAR_TTL_MS, maxEntries: 300 });

type LocalizableYearTitle = {
  mediaType: MediaType;
  tmdbId: number;
  title: string;
  translationFallback?: boolean;
};

const localizeYearTitle = <T extends LocalizableYearTitle>(
  title: T,
  locale: Locale,
  overlays: MediaOverlayMap,
): T & { translationFallback: boolean } => {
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
};

const collectYearTitleRefs = (review: InterisWrap) => {
  const titles: Array<Pick<LocalizableYearTitle, "mediaType" | "tmdbId">> = [];
  const add = (title: { mediaType: MediaType; tmdbId: number } | null | undefined) => {
    if (title) titles.push({ mediaType: title.mediaType, tmdbId: title.tmdbId });
  };
  add(review.firstWatch);
  add(review.lastWatch);
  for (const title of review.directorTitles) add(title);
  for (const title of review.topRated) add(title);
  for (const title of review.topFilms) add(title);
  for (const title of review.topSeries) add(title);
  add(review.topFilm);
  add(review.topSeriesSpotlight);
  add(review.mostRewatched);
  if (review.reviews.mostLiked?.tmdbId) {
    add({
      mediaType: review.reviews.mostLiked.mediaType,
      tmdbId: review.reviews.mostLiked.tmdbId,
    });
  }
  return titles;
};

type GenreNameMap = Map<string, string>;

const localizeRecapGenres = async (
  review: InterisWrap,
  locale: Locale,
): Promise<{ topGenres: InterisWrap["topGenres"]; names: GenreNameMap }> => {
  if (locale === DEFAULT_LOCALE || review.topGenres.length === 0) {
    return { topGenres: review.topGenres, names: new Map() };
  }
  const names = await MediaTranslationService.getLocalizedGenreNameMap(locale);
  if (names.size === 0) {
    return { topGenres: review.topGenres, names };
  }
  return {
    topGenres: review.topGenres.map((row) => ({
      ...row,
      genre: names.get(row.genre.trim().toLowerCase()) ?? row.genre,
    })),
    names,
  };
};

const localizeGenreTraits = (
  persona: InterisWrap["persona"],
  names: GenreNameMap,
): InterisWrap["persona"] => {
  if (!persona || names.size === 0) return persona;
  let changed = false;
  const traits = persona.traits.map((trait) => {
    const localized = names.get(trait.trim().toLowerCase());
    if (localized && localized !== trait) {
      changed = true;
      return localized;
    }
    return trait;
  });
  return changed ? { ...persona, traits } : persona;
};

const localizeInterisWrap = async (
  review: InterisWrap,
  locale: Locale,
): Promise<InterisWrap> => {
  const [overlays, genres] = await Promise.all([
    loadMediaOverlays(locale, collectYearTitleRefs(review)),
    localizeRecapGenres(review, locale),
  ]);
  const localize = <T extends LocalizableYearTitle>(title: T) =>
    localizeYearTitle(title, locale, overlays);
  const localizeNullable = <T extends LocalizableYearTitle>(title: T | null) =>
    title ? localize(title) : null;

  let mostLiked = review.reviews.mostLiked;
  if (mostLiked) {
    const { baseTitle, suffix } = localizeMostLikedTitle(
      mostLiked.mediaTitle,
      mostLiked.mediaType === "movie",
      locale,
    );
    const localized = mostLiked.tmdbId
      ? localizeTitleValue({
          locale,
          overlays,
          mediaType: mostLiked.mediaType,
          tmdbId: mostLiked.tmdbId,
          title: baseTitle,
        })
      : { title: baseTitle, translationFallback: false };
    mostLiked = {
      ...mostLiked,
      mediaTitle: `${localized.title ?? baseTitle}${suffix}`,
      translationFallback: localized.translationFallback,
    };
  }

  return {
    ...review,
    firstWatch: localizeNullable(review.firstWatch),
    lastWatch: localizeNullable(review.lastWatch),
    directorTitles: review.directorTitles.map(localize),
    topRated: review.topRated.map(localize),
    topFilms: review.topFilms.map(localize),
    topSeries: review.topSeries.map(localize),
    topGenres: genres.topGenres,
    persona: localizeGenreTraits(review.persona, genres.names),
    topFilm: localizeNullable(review.topFilm),
    topSeriesSpotlight: localizeNullable(review.topSeriesSpotlight),
    mostRewatched: localizeNullable(review.mostRewatched),
    reviews: { ...review.reviews, mostLiked },
  };
};

// Viewer-independent, so cached in-process per user and year; never writes.
export class InterisWrapReadService {
  static async read(
    username: string,
    year: number,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<InterisWrap | null> {
    const owner = await ownerCache(username);
    if (!owner) return null;
    const review =
      year === currentInterisWrapYear()
        ? await currentYearCache(owner, year)
        : await pastYearCache(owner, year);
    return localizeInterisWrap(review, locale);
  }
}
