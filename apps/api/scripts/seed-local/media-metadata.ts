import type { CatalogFilm, CatalogSeries } from "./types";

export const filmSubjectMetadata = (film: CatalogFilm) => ({
  movieId: film.id,
  mediaType: "movie" as const,
  tmdbId: film.tmdbId,
  title: film.title,
  posterPath: film.posterPath,
  releaseYear: film.releaseYear,
});

export const seriesSubjectMetadata = (series: CatalogSeries) => ({
  seriesId: series.id,
  tmdbId: series.tmdbId,
  title: series.title,
  posterPath: series.posterPath,
  releaseYear: series.firstAirYear,
  mediaType: "tv" as const,
});

export const reviewCreatedMetadata = (input: {
  reviewId: string;
  content: string;
  containsSpoilers: boolean;
  excerptOf: (content: string) => string;
}) => ({
  reviewId: input.reviewId,
  containsSpoilers: input.containsSpoilers,
  excerpt: input.excerptOf(input.content),
});
