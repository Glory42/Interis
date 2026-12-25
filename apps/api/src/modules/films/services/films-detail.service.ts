import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import { getFilmCredits } from "../../../infrastructure/tmdb/films";
import type { FilmsDetailTmdbClient } from "./films-detail-tmdb-client";
import { defaultFilmsDetailTmdbClient } from "./films-detail-tmdb-client";
import { loadReviewEngagement } from "../../media/helpers/review-engagement.helper";
import {
  assembleFilmDetail,
  assembleFilmReviewsPage,
  type FilmDetailInputs,
} from "../helpers/assemble-film-detail.helper";
import { FilmsRepository } from "../repositories/films.repository";
import { WatchLogStores } from "../../media/repositories/watch-log.repository";
import { YourRatingService } from "../../media-interactions/services/your-rating.service";
import { FilmsReviewsRepository } from "../repositories/films-reviews.repository";
import { FilmsCacheService } from "./films-cache.service";
import { createTtlCache } from "../../../infrastructure/cache/ttl-cache.helper";
import {
  ANONYMOUS_DETAIL_CACHE_MAX_ENTRIES,
  ANONYMOUS_DETAIL_CACHE_TTL_MS,
} from "../../media/constants/anonymous-detail-cache.constants";
import { PeopleCacheService } from "../../people/services/people-cache.service";
import { MediaTranslationService } from "../../media/services/media-translation.service";
import { MediaDetailLocalizationService } from "../../media/services/media-detail-localization.service";
import { anonymousDetailCacheKey } from "../../media/helpers/media-detail-translation.helper";
import { normalizeFilmGenres } from "../helpers/films-format.helper";
import { UNSAVED_MEDIA_ID } from "../../media/constants/unsaved-media.constants";
import type { FilmDetailReviewSort } from "../dto/films.dto";
import type { FilmDetailResponse, FilmReviewsPageResponse } from "../types/films.types";

type FilmRow = NonNullable<Awaited<ReturnType<typeof FilmsCacheService.findForRead>>>;
type TmdbCredits = NonNullable<Awaited<ReturnType<typeof getFilmCredits>>>;

const toNullableTrimmedText = (value: string | null | undefined): string | null => {
  if (!value) {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

// TMDB lists a director once per department credit; keep the first
// occurrence of each person id.
const dedupeDirectorCredits = (credits: TmdbCredits | null) => {
  const directorCredits = (credits?.crew ?? []).filter(
    (crewMember) => crewMember.job === "Director",
  );
  const unique = new Map<number, (typeof directorCredits)[number]>();
  for (const directorCredit of directorCredits) {
    if (!unique.has(directorCredit.id)) {
      unique.set(directorCredit.id, directorCredit);
    }
  }
  return [...unique.values()];
};

type DetailInput = {
  tmdbId: number;
  viewerUserId?: string | null;
  reviewsSort: FilmDetailReviewSort;
  reviewsPage: number;
  reviewsLimit: number;
  locale?: Locale;
};

const getCachedAnonymousDetail = createTtlCache(
  (input: DetailInput, tmdbClient: FilmsDetailTmdbClient) =>
    FilmsDetailService.loadDetail(input, tmdbClient),
  {
    ttlMs: ANONYMOUS_DETAIL_CACHE_TTL_MS,
    maxEntries: ANONYMOUS_DETAIL_CACHE_MAX_ENTRIES,
    keyFn: (input) => anonymousDetailCacheKey(input),
  },
);

export class FilmsDetailService {
  static async getDetail(
    input: DetailInput,
    tmdbClient: FilmsDetailTmdbClient = defaultFilmsDetailTmdbClient,
  ): Promise<FilmDetailResponse | null> {
    if (!input.viewerUserId) {
      return getCachedAnonymousDetail(input, tmdbClient);
    }

    return FilmsDetailService.loadDetail(input, tmdbClient);
  }

  // Uncached detail load - getDetail routes logged-out viewers through the shared cache.
  static async loadDetail(
    input: DetailInput,
    tmdbClient: FilmsDetailTmdbClient = defaultFilmsDetailTmdbClient,
  ): Promise<FilmDetailResponse | null> {
    const movie = await FilmsCacheService.findForRead(input.tmdbId);
    if (!movie) {
      return null;
    }

    const inputs = await FilmsDetailService.gather(movie, input, tmdbClient);
    return assembleFilmDetail(inputs);
  }

  // The dedicated "load more reviews" endpoint - skips re-fetching TMDB/cast.
  static async getReviews(input: {
    tmdbId: number;
    viewerUserId?: string | null;
    sort: FilmDetailReviewSort;
    page: number;
    limit: number;
  }): Promise<FilmReviewsPageResponse | null> {
    const movie = await FilmsCacheService.findForRead(input.tmdbId);
    if (!movie) {
      return null;
    }

    const viewerUserId = input.viewerUserId ?? null;
    const offset = (input.page - 1) * input.limit;

    const { rows: reviewRows, totalCount } = await FilmsReviewsRepository.getReviewRowsByMovieId(
      movie.id,
      { sort: input.sort, limit: input.limit, offset, viewerUserId },
    );

    const engagement = await loadReviewEngagement(
      FilmsReviewsRepository,
      reviewRows.map((reviewRow) => reviewRow.id),
      viewerUserId,
    );

    return assembleFilmReviewsPage({
      reviewRows,
      engagement,
      sort: input.sort,
      page: input.page,
      limit: input.limit,
      totalCount,
    });
  }

  // Every IO the detail response depends on: TMDB reads, movie repository
  // reads, the director backfill write, person-link resolution, review
  // engagement, and the viewer-only reads. Returns a fully-resolved
  // MovieDetailInputs for the pure assembleMovieDetail step.
  private static async gather(
    movie: FilmRow,
    input: {
      tmdbId: number;
      viewerUserId?: string | null;
      reviewsSort: FilmDetailReviewSort;
      reviewsPage: number;
      reviewsLimit: number;
      locale?: Locale;
    },
    tmdbClient: FilmsDetailTmdbClient,
  ): Promise<FilmDetailInputs> {
    const viewerUserId = input.viewerUserId ?? null;
    const locale = input.locale ?? DEFAULT_LOCALE;
    const reviewsOffset = (input.reviewsPage - 1) * input.reviewsLimit;
    // A title nobody has saved yet has no logs, reviews or ratings to query.
    const isSaved = movie.id !== UNSAVED_MEDIA_ID;

    const [tmdbDetail, tmdbCredits, logsCount, reviewsPage, tmdbSimilar, communityRatings] =
      await Promise.all([
        tmdbClient.getDetails(input.tmdbId, locale).catch(() => null),
        tmdbClient.getCredits(input.tmdbId, locale).catch(() => null),
        isSaved ? FilmsRepository.getLogsCountByMovieId(movie.id) : 0,
        isSaved
          ? FilmsReviewsRepository.getReviewRowsByMovieId(movie.id, {
              sort: input.reviewsSort,
              limit: input.reviewsLimit,
              offset: reviewsOffset,
              viewerUserId,
            })
          : { rows: [], totalCount: 0 },
        tmdbClient.getSimilar(input.tmdbId, locale).catch(() => []),
        isSaved ? YourRatingService.communityRatings("movie", movie.id) : [],
      ]);
    const { rows: reviewRows, totalCount: reviewsTotalCount } = reviewsPage;

    const [localizedText, localizedGenres] = await Promise.all([
      MediaDetailLocalizationService.resolve({
        mediaType: "movie",
        tmdbId: input.tmdbId,
        locale,
        english: {
          title: movie.title,
          overview: movie.overview,
          tagline: movie.tagline,
          originalTitle:
            tmdbDetail?.original_title.trim() || movie.originalTitle || null,
          originalLanguage: tmdbDetail?.original_language ?? null,
        },
        tmdbTranslations: tmdbDetail?.translations,
        fetchOriginalDetails: tmdbClient.getOriginalLanguageDetails
          ? async (language) => {
              const detail = await tmdbClient.getOriginalLanguageDetails?.(
                input.tmdbId,
                language,
              );
              return detail
                ? {
                    title: detail.original_title,
                    overview: detail.overview,
                    tagline: detail.tagline,
                  }
                : null;
            }
          : undefined,
      }),
      MediaTranslationService.getLocalizedGenres(
        "movie",
        locale,
        normalizeFilmGenres(movie.genres),
      ),
    ]);

    const uniqueDirectorCredits = dedupeDirectorCredits(tmdbCredits);

    const resolvedDirectorName =
      uniqueDirectorCredits
        .map((directorCredit) => toNullableTrimmedText(directorCredit.name))
        .find((directorName): directorName is string => Boolean(directorName)) ?? movie.director;

    if (!movie.director && resolvedDirectorName && isSaved) {
      await FilmsRepository.updateDirectorByTmdbId(input.tmdbId, resolvedDirectorName).catch(
        () => undefined,
      );
    }

    const directorSeeds = uniqueDirectorCredits.map((directorCredit) => ({
      tmdbPersonId: directorCredit.id,
      name: directorCredit.name,
      profilePath: directorCredit.profile_path,
      knownForDepartment: directorCredit.known_for_department,
      popularity: directorCredit.popularity,
      routeRole: "director" as const,
      job: directorCredit.job,
      department: directorCredit.department,
    }));
    const castSeeds = [...(tmdbCredits?.cast ?? [])]
      .sort((leftMember, rightMember) => leftMember.order - rightMember.order)
      .slice(0, 20)
      .map((castMember) => ({
        tmdbPersonId: castMember.id,
        name: castMember.name,
        profilePath: castMember.profile_path,
        knownForDepartment: castMember.known_for_department,
        popularity: castMember.popularity,
        routeRole: "actor" as const,
        character: castMember.character,
        department: castMember.known_for_department,
      }));
    const [directors = [], cast = []] = await PeopleCacheService.ensurePersonLinkGroups([
      directorSeeds,
      castSeeds,
    ]);

    const engagement = await loadReviewEngagement(
      FilmsReviewsRepository,
      reviewRows.map((reviewRow) => reviewRow.id),
      viewerUserId,
    );

    const [viewerDiary, viewerRating, viewerReviewRow] = viewerUserId && isSaved
      ? await Promise.all([
          WatchLogStores.film.findLatest(viewerUserId, movie.id),
          YourRatingService.resolve("movie", viewerUserId, movie.id),
          FilmsRepository.getViewerReviewRows(viewerUserId, movie.id),
        ])
      : [null, null, []];

    return {
      movie,
      localizedText,
      localizedGenres,
      tmdbDetail,
      directors,
      cast,
      resolvedDirectorName,
      logsCount,
      reviewRows,
      engagement,
      communityRatings,
      tmdbSimilar,
      viewerDiary,
      viewerRating,
      viewerReview: viewerReviewRow[0] ?? null,
      viewerUserId,
      reviewsSort: input.reviewsSort,
      reviewsPage: input.reviewsPage,
      reviewsLimit: input.reviewsLimit,
      reviewsTotalCount,
    };
  }

  static async getLogsByTmdbId(tmdbId: number, limit?: number, offset?: number) {
    const movie = await FilmsCacheService.findForRead(tmdbId);
    if (movie.id === UNSAVED_MEDIA_ID) return [];
    return FilmsRepository.getLogsByMovieId(movie.id, limit, offset);
  }
}
