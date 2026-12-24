import { z } from "zod";
import { mediaTypeSchema } from "./shared";

export const filmArchiveSortSchema = z.enum([
  "trending",
  "release_desc",
  "release_asc",
  "logs_desc",
  "rating_user_desc",
  "rating_tmdb_desc",
  "title_asc",
]);

export const filmArchivePeriodSchema = z.enum([
  "all_time",
  "this_year",
  "last_10_years",
  "this_week",
  "today",
]);

export const seriesArchiveSortSchema = z.enum([
  "trending",
  "first_air_desc",
  "first_air_asc",
  "logs_desc",
  "rating_user_desc",
  "rating_tmdb_desc",
  "title_asc",
]);

export const seriesArchivePeriodSchema = z.enum([
  "all_time",
  "this_year",
  "last_10_years",
  "this_week",
  "today",
]);

export const archiveQuerySchema = z.object({
  genre: z.string().optional(),
  language: z.string().optional(),
  sort: z.string().optional(),
  period: z.string().optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).optional(),
});

export const filmDetailQuerySchema = z.object({
  reviewsSort: z.enum(["popular", "recent", "following"]).optional(),
  reviewsPage: z.coerce.number().int().min(1).optional(),
  reviewsLimit: z.coerce.number().int().min(1).optional(),
});

export const archiveGenreSchema = z.object({ id: z.number().int(), name: z.string() }).passthrough();

export const archiveGenreOptionSchema = z
  .object({ id: z.number().int().nullable(), name: z.string(), count: z.number().int().nullable() })
  .passthrough();

const archiveCommonFields = {
  totalCount: z.number().int().nonnegative(),
  filteredCount: z.number().int().nonnegative(),
  selectedGenre: z.string().nullable(),
  selectedLanguage: z.string().nullable(),
  selectedSort: z.string(),
  selectedPeriod: z.string(),
  availableGenres: z.array(archiveGenreOptionSchema),
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  hasMore: z.boolean(),
  nextPage: z.number().int().nullable(),
};

export const filmArchiveFeaturedFilmSchema = z
  .object({
    tmdbId: z.number().int(),
    title: z.string(),
    posterPath: z.string().nullable(),
    backdropPath: z.string().nullable(),
    releaseDate: z.string().nullable(),
    releaseYear: z.number().int().nullable(),
    director: z.string().nullable(),
    translationFallback: z.boolean().default(false),
  })
  .passthrough();

export const filmArchiveItemSchema = z
  .object({
    tmdbId: z.number().int(),
    title: z.string(),
    posterPath: z.string().nullable(),
    backdropPath: z.string().nullable(),
    releaseDate: z.string().nullable(),
    releaseYear: z.number().int().nullable(),
    director: z.string().nullable(),
    languageCode: z.string().nullable(),
    genres: z.array(archiveGenreSchema),
    primaryGenre: z.string().nullable(),
    logCount: z.number().int().nonnegative(),
    avgRatingOutOfTen: z.number().nullable(),
    tmdbRatingOutOfTen: z.number().nullable(),
    tmdbVoteCount: z.number().int().nullable(),
    ratedLogCount: z.number().int().nonnegative(),
    viewerHasLogged: z.boolean(),
    viewerWatchlisted: z.boolean(),
    translationFallback: z.boolean().default(false),
  })
  .passthrough();

export const filmArchiveResponseSchema = z
  .object({
    ...archiveCommonFields,
    featuredMovie: filmArchiveFeaturedFilmSchema.nullable(),
    items: z.array(filmArchiveItemSchema),
  })
  .passthrough();

export const seriesArchiveFeaturedItemSchema = z
  .object({
    tmdbId: z.number().int(),
    title: z.string(),
    posterPath: z.string().nullable(),
    backdropPath: z.string().nullable(),
    firstAirDate: z.string().nullable(),
    firstAirYear: z.number().int().nullable(),
    creator: z.string().nullable(),
    network: z.string().nullable(),
    translationFallback: z.boolean().default(false),
  })
  .passthrough();

export const seriesArchiveItemSchema = z
  .object({
    tmdbId: z.number().int(),
    title: z.string(),
    posterPath: z.string().nullable(),
    backdropPath: z.string().nullable(),
    firstAirDate: z.string().nullable(),
    firstAirYear: z.number().int().nullable(),
    creator: z.string().nullable(),
    network: z.string().nullable(),
    languageCode: z.string().nullable(),
    genres: z.array(archiveGenreSchema),
    primaryGenre: z.string().nullable(),
    logCount: z.number().int().nonnegative(),
    avgRatingOutOfTen: z.number().nullable(),
    tmdbRatingOutOfTen: z.number().nullable(),
    tmdbVoteCount: z.number().int().nullable(),
    ratedLogCount: z.number().int().nonnegative(),
    numberOfEpisodes: z.number().int().nullable(),
    viewerHasLogged: z.boolean(),
    viewerWatchlisted: z.boolean(),
    viewerFullyWatched: z.boolean(),
    viewerHasProgress: z.boolean(),
    translationFallback: z.boolean().default(false),
  })
  .passthrough();

export const seriesArchiveResponseSchema = z
  .object({
    ...archiveCommonFields,
    featuredSeries: seriesArchiveFeaturedItemSchema.nullable(),
    items: z.array(seriesArchiveItemSchema),
  })
  .passthrough();

export const reviewAuthorSchema = z
  .object({
    id: z.string(),
    username: z.string(),
    displayUsername: z.string().nullable(),
    avatarUrl: z.string().nullable(),
  })
  .passthrough();

export const filmDetailReviewItemSchema = z
  .object({
    id: z.string(),
    content: z.string(),
    containsSpoilers: z.boolean(),
    createdAt: z.string(),
    updatedAt: z.string(),
    watchedDate: z.string().nullable(),
    rating: z.number().nullable(),
    likeCount: z.number().int().nonnegative(),
    viewerHasLiked: z.boolean(),
    author: reviewAuthorSchema,
  })
  .passthrough();

export const detailUserRatingSchema = z
  .object({
    diaryEntryId: z.string().nullable(),
    reviewId: z.string().nullable(),
    watchedDate: z.string().nullable(),
    rewatch: z.boolean(),
    rating: z.number().nullable(),
    reviewContent: z.string().nullable(),
    reviewContainsSpoilers: z.boolean().nullable(),
  })
  .passthrough();

export const ratingBreakdownSchema = z
  .object({
    totalRatedReviews: z.number().int().nonnegative(),
    averageRating: z.number().nullable(),
    buckets: z.array(
      z.object({
        ratingValue: z.number(),
        count: z.number().int().nonnegative(),
        percentage: z.number(),
      }),
    ),
  })
  .passthrough();

export const filmDetailResponseSchema = z
  .object({
    movie: z
      .object({
        id: z.number().int(),
        tmdbId: z.number().int(),
        title: z.string(),
        originalTitle: z.string().nullable(),
        posterPath: z.string().nullable(),
        backdropPath: z.string().nullable(),
        releaseDate: z.string().nullable(),
        releaseYear: z.number().int().nullable(),
        director: z.string().nullable(),
        runtime: z.number().int().nullable(),
        overview: z.string().nullable(),
        tagline: z.string().nullable(),
        genres: z.array(archiveGenreSchema),
        languageCode: z.string().nullable(),
        translationFallback: z.boolean().default(false),
      })
      .passthrough(),
    logsCount: z.number().int().nonnegative(),
    reviewCount: z.number().int().nonnegative(),
    userRating: detailUserRatingSchema.nullable(),
    reviewsSort: z.string(),
    reviews: z.array(filmDetailReviewItemSchema),
    reviewsPage: z.number().int().positive(),
    reviewsLimit: z.number().int().positive(),
    reviewsHasMore: z.boolean(),
    ratingBreakdown: ratingBreakdownSchema,
    similar: z.array(
      z
        .object({
          tmdbId: z.number().int(),
          title: z.string(),
          posterPath: z.string().nullable(),
          releaseYear: z.number().int().nullable(),
          translationFallback: z.boolean().default(false),
        })
        .passthrough(),
    ),
  })
  .passthrough();

export const seriesDetailResponseSchema = z
  .object({
    series: z
      .object({
        id: z.number().int(),
        tmdbId: z.number().int(),
        title: z.string(),
        originalTitle: z.string().nullable(),
        posterPath: z.string().nullable(),
        backdropPath: z.string().nullable(),
        firstAirDate: z.string().nullable(),
        firstAirYear: z.number().int().nullable(),
        creator: z.string().nullable(),
        network: z.string().nullable(),
        numberOfSeasons: z.number().int().nullable(),
        numberOfEpisodes: z.number().int().nullable(),
        status: z.string().nullable(),
        overview: z.string().nullable(),
        genres: z.array(archiveGenreSchema),
        translationFallback: z.boolean().default(false),
      })
      .passthrough(),
    logsCount: z.number().int().nonnegative(),
    reviewCount: z.number().int().nonnegative(),
    userRating: detailUserRatingSchema.nullable(),
    reviewsSort: z.string(),
    reviews: z.array(filmDetailReviewItemSchema),
    reviewsPage: z.number().int().positive(),
    reviewsLimit: z.number().int().positive(),
    reviewsHasMore: z.boolean(),
    ratingBreakdown: ratingBreakdownSchema,
    similar: z.array(
      z
        .object({
          tmdbId: z.number().int(),
          title: z.string(),
          posterPath: z.string().nullable(),
          firstAirYear: z.number().int().nullable(),
          translationFallback: z.boolean().default(false),
        })
        .passthrough(),
    ),
    viewerTracking: z.record(z.string(), z.unknown()).nullable().optional(),
  })
  .passthrough();

export const filmReviewsPageResponseSchema = z
  .object({
    items: z.array(filmDetailReviewItemSchema),
    sort: z.string(),
    page: z.number().int().positive(),
    limit: z.number().int().positive(),
    totalCount: z.number().int().nonnegative(),
    hasMore: z.boolean(),
  })
  .passthrough();

export const unifiedSearchResultSchema = z
  .object({
    mediaType: mediaTypeSchema,
    tmdbId: z.number().int(),
    title: z.string(),
    posterPath: z.string().nullable(),
    releaseDate: z.string().nullable(),
    popularity: z.number(),
    // Director (film) or creator (TV), only when the title is already cached.
    credit: z.string().nullable().optional().default(null),
    translationFallback: z.boolean().default(false),
  })
  .passthrough();

export const watchProvidersResponseSchema = z.record(z.string(), z.unknown());

export type FilmArchiveQuery = z.infer<typeof archiveQuerySchema>;
export type FilmDetailResponse = z.infer<typeof filmDetailResponseSchema>;
export type SeriesDetailResponse = z.infer<typeof seriesDetailResponseSchema>;
export type FilmArchiveResponse = z.infer<typeof filmArchiveResponseSchema>;
export type SeriesArchiveResponse = z.infer<typeof seriesArchiveResponseSchema>;
export type UnifiedSearchResult = z.infer<typeof unifiedSearchResultSchema>;
