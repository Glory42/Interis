import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import {
  getNowPlayingFilms as tmdbNowPlaying,
  getTrendingFilms as tmdbTrending,
  searchFilms as tmdbSearch,
  type LocalizedTmdbSearchFilm,
  type TMDBFilmDetailWithTranslations,
} from "../../infrastructure/tmdb/films";
import type {
  FilmArchivePeriod,
  FilmArchiveSort,
  FilmDetailReviewSort,
} from "./dto/films.dto";
import { FilmsArchiveService } from "./services/films-archive.service";
import { FilmsCacheService } from "./services/films-cache.service";
import { FilmsDetailService } from "./services/films-detail.service";
import { FilmsRepository } from "./repositories/films.repository";
import { MediaTranslationService } from "../media/services/media-translation.service";
import { normalizeFilmGenres } from "./helpers/films-format.helper";

export class FilmsService {
  static async search(
    query: string,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<LocalizedTmdbSearchFilm[]> {
    return locale === DEFAULT_LOCALE ? tmdbSearch(query) : tmdbSearch(query, locale);
  }

  static async getRecent(
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<LocalizedTmdbSearchFilm[]> {
    return locale === DEFAULT_LOCALE ? tmdbNowPlaying() : tmdbNowPlaying(locale);
  }

  static async getTrending(locale: Locale = DEFAULT_LOCALE) {
    const trendingMovies =
      locale === DEFAULT_LOCALE ? await tmdbTrending("week") : await tmdbTrending("week", locale);

    return trendingMovies.slice(0, 9).map((movie) => {
      const releaseYear = movie.release_date
        ? Number.parseInt(movie.release_date.slice(0, 4), 10)
        : Number.NaN;

      return {
        tmdbId: movie.id,
        title: movie.title,
        posterPath: movie.poster_path,
        releaseYear: Number.isNaN(releaseYear) ? null : releaseYear,
        translationFallback: Boolean(movie.translationFallback),
      };
    });
  }

  static async findOrCreate(tmdbId: number) {
    return FilmsCacheService.findOrCreate(tmdbId);
  }

  static async findForRead(tmdbId: number) {
    return FilmsCacheService.findForRead(tmdbId);
  }

  static async getLocalizedByTmdbId(
    tmdbId: number,
    locale: Locale = DEFAULT_LOCALE,
  ) {
    const movie = await FilmsCacheService.findForRead(tmdbId);
    if (!movie) {
      return null;
    }
    const [[localized], genres] = await Promise.all([
      MediaTranslationService.localizeItems(locale, [
        {
          mediaType: "movie",
          tmdbId: movie.tmdbId,
          title: movie.title,
          overview: movie.overview,
          tagline: movie.tagline,
        },
      ]),
      MediaTranslationService.getLocalizedGenres(
        "movie",
        locale,
        normalizeFilmGenres(movie.genres),
      ),
    ]);
    if (!localized) {
      return { ...movie, genres, translationFallback: false };
    }
    return {
      ...movie,
      title: localized.title,
      overview: localized.overview,
      tagline: localized.tagline,
      genres,
      translationFallback: localized.translationFallback,
    };
  }

  static async cacheMovie(tmdbData: TMDBFilmDetailWithTranslations) {
    return FilmsCacheService.cacheMovie(tmdbData);
  }

  static async getDetail(input: {
    tmdbId: number;
    viewerUserId?: string | null;
    reviewsSort: FilmDetailReviewSort;
    reviewsPage: number;
    reviewsLimit: number;
    locale?: Locale;
  }) {
    return FilmsDetailService.getDetail(input);
  }

  static async getReviews(input: {
    tmdbId: number;
    viewerUserId?: string | null;
    sort: FilmDetailReviewSort;
    page: number;
    limit: number;
  }) {
    return FilmsDetailService.getReviews(input);
  }

  static async getArchive(input: {
    genre: string | null;
    language: string | null;
    sort: FilmArchiveSort;
    period: FilmArchivePeriod;
    page: number;
    limit: number;
    viewerUserId?: string | null;
    locale?: Locale;
  }) {
    return FilmsArchiveService.getArchive(input);
  }

  static async getLogsByTmdbId(tmdbId: number, limit?: number, offset?: number) {
    return FilmsDetailService.getLogsByTmdbId(tmdbId, limit, offset);
  }

  static async findCachedDirectors(tmdbIds: number[]): Promise<Map<number, string>> {
    const rows = await FilmsRepository.findDirectorsByTmdbIds(tmdbIds);
    return new Map(rows.flatMap((row) => (row.director ? [[row.tmdbId, row.director] as const] : [])));
  }
}
