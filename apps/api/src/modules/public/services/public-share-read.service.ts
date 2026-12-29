import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import { displayNameOf } from "@interis/core";
import { NotFoundError } from "../../../commons/errors/app-error";
import { isUuid } from "../../../commons/helpers/uuid.helper";
import { FilmsService } from "../../films/films.service";
import { TvService } from "../../tv/tv.service";
import { PeopleRepository } from "../../people/repositories/people.repository";
import { InterisWrapService } from "../../interis-wrap/interis-wrap.service";
import { MediaTranslationService } from "../../media/services/media-translation.service";
import { PublicShareRepository } from "../repositories/public-share.repository";

export type ShareMediaKind = "film" | "series";

export type ShareReview = {
  id: string;
  version: string;
  authorUsername: string;
  authorName: string;
  authorAvatarUrl: string | null;
  content: string;
  containsSpoilers: boolean;
  mediaKind: ShareMediaKind;
  mediaTitle: string;
  year: number | null;
  posterPath: string | null;
  backdropPath: string | null;
  rating: number | null;
};

// A content version for card URLs, so an edit gets a fresh image past every cache.
const versionOf = (date: Date) => Math.floor(date.getTime() / 1000).toString(36);

const nullIfNotFound = <T>(promise: Promise<T>): Promise<T | null> =>
  promise.catch((error: unknown) => {
    if (error instanceof NotFoundError) return null;
    throw error;
  });

const genreNames = (genres: { name: string }[] | null | undefined) => (genres ?? []).map((genre) => genre.name);

// Normalised, public-only reads behind link previews and share cards. Never writes
// (Films and Series go through findForRead).
export class PublicShareReadService {
  static async getReview(
    reviewId: string,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<ShareReview | null> {
    if (!isUuid(reviewId)) return null;
    const row = await PublicShareRepository.findReview(reviewId);
    if (!row) return null;

    const isFilm = row.mediaType === "movie";
    const rawTitle = isFilm ? row.filmTitle : row.seriesTitle;
    const tmdbId = isFilm ? row.filmTmdbId : row.seriesTmdbId;
    let baseTitle =
      rawTitle ?? (isFilm ? (locale === "tr" ? "Bilinmeyen film" : "Unknown movie") : locale === "tr" ? "Bilinmeyen dizi" : "Unknown series");
    if (rawTitle && tmdbId && locale !== DEFAULT_LOCALE) {
      const [localized] = await MediaTranslationService.localizeItems(locale, [
        { mediaType: isFilm ? "movie" : "tv", tmdbId, title: rawTitle },
      ]);
      baseTitle = localized?.title ?? rawTitle;
    }
    let mediaTitle = baseTitle;
    if (!isFilm && row.seasonNumber !== null) {
      // The same label the in-app review page builds (users-reviews.repository.ts).
      const season = locale === "tr" ? `Sezon ${row.seasonNumber}` : `Season ${row.seasonNumber}`;
      const label = row.episodeNumber !== null ? `S${row.seasonNumber}E${row.episodeNumber}` : season;
      mediaTitle = `${mediaTitle} · ${label}`;
    }

    return {
      id: row.id,
      version: versionOf(row.updatedAt),
      authorUsername: row.authorUsername,
      authorName: displayNameOf({ username: row.authorUsername, displayUsername: row.authorDisplayUsername }),
      authorAvatarUrl: row.authorAvatarUrl,
      content: row.content,
      containsSpoilers: row.containsSpoilers,
      mediaKind: (isFilm ? "film" : "series") satisfies ShareMediaKind,
      mediaTitle,
      year: isFilm ? row.filmYear : row.seriesYear,
      posterPath: isFilm ? row.filmPosterPath : row.seriesPosterPath,
      backdropPath: isFilm ? row.filmBackdropPath : row.seriesBackdropPath,
      rating: (isFilm ? row.filmLogRating : (row.episodeRating ?? row.seasonRating ?? row.seriesLogRating)) ?? null,
    };
  }

  static async getProfile(username: string) {
    const row = await PublicShareRepository.findProfile(username);
    if (!row) return null;
    return { ...row, displayName: displayNameOf(row) };
  }

  static async getList(listId: string) {
    if (!isUuid(listId)) return null;
    const row = await PublicShareRepository.findPublicList(listId);
    if (!row) return null;
    return {
      ...row,
      version: versionOf(row.updatedAt),
      ownerName: displayNameOf({ username: row.ownerUsername, displayUsername: row.ownerDisplayUsername }),
    };
  }

  static async getFilm(tmdbId: number, options: { withRating: boolean; locale?: Locale }) {
    const locale = options.locale ?? DEFAULT_LOCALE;
    const [film, communityRating] = await Promise.all([
      nullIfNotFound(FilmsService.getLocalizedByTmdbId(tmdbId, locale)),
      options.withRating ? PublicShareRepository.getCommunityRating("movie", tmdbId) : null,
    ]);
    if (!film) return null;
    return {
      mediaKind: "film" as ShareMediaKind,
      tmdbId,
      title: film.title,
      year: film.releaseYear,
      credit: film.director ?? null,
      genres: genreNames(film.genres),
      overview: film.overview,
      posterPath: film.posterPath,
      backdropPath: film.backdropPath,
      communityRating,
    };
  }

  static async getSeries(tmdbId: number, options: { withRating: boolean; locale?: Locale }) {
    const locale = options.locale ?? DEFAULT_LOCALE;
    const [series, communityRating] = await Promise.all([
      nullIfNotFound(TvService.getLocalizedByTmdbId(tmdbId, locale)),
      options.withRating ? PublicShareRepository.getCommunityRating("tv", tmdbId) : null,
    ]);
    if (!series) return null;
    return {
      mediaKind: "series" as ShareMediaKind,
      tmdbId,
      title: series.title,
      year: series.firstAirYear,
      credit: series.creator ?? null,
      genres: series.genres.map((genre) => genre.name),
      overview: series.overview,
      posterPath: series.posterPath,
      backdropPath: series.backdropPath,
      numberOfSeasons: series.numberOfSeasons,
      communityRating,
    };
  }

  // The same cached Interis Wrap the recap page reads; null for an unknown or suspended user.
  static async getInterisWrap(
    username: string,
    year: number,
    locale: Locale = DEFAULT_LOCALE,
  ) {
    return InterisWrapService.read(username, year, locale);
  }

  // Cached People only, like the in-app page: an unknown slug is a 404 there too.
  static async getPerson(slug: string) {
    const resolved = await PeopleRepository.findByCanonicalOrAliasSlug(slug);
    return resolved?.person ?? null;
  }
}
