import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import {
  listShareTextForLocale,
  mediaShareTextForLocale,
  personShareTextForLocale,
  profileShareTextForLocale,
  recapShareTextForLocale,
  reviewShareTextForLocale,
  seasonShareTextForLocale,
  shareCardPathForLocale,
} from "@interis/core";
import { tmdbImageUrl } from "../../../infrastructure/tmdb/tmdb-images.helper";
import { recapVersion } from "../helpers/recap-share.helper";
import type { ShareMeta } from "../dto/public-share.dto";
import { PublicShareReadService } from "./public-share-read.service";

// Link-preview meta per shareable page. `path` is relative to the web app's origin and a
// relative `image` to the API's, so neither depends on which host served the request.
export class PublicMetaService {
  static async review(
    username: string,
    reviewId: string,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<ShareMeta | null> {
    const review = await PublicShareReadService.getReview(reviewId, locale);
    if (!review || review.authorUsername !== username) return null;
    return {
      kind: "review",
      ogType: "article",
      ...reviewShareTextForLocale(review, locale),
      image: shareCardPathForLocale("review", review.id, review.version, locale),
      path: `/reviews/${encodeURIComponent(username)}/${review.id}`,
    };
  }

  static async profile(username: string, locale: Locale = DEFAULT_LOCALE): Promise<ShareMeta | null> {
    const profile = await PublicShareReadService.getProfile(username);
    if (!profile) return null;
    return {
      kind: "profile",
      ogType: "profile",
      ...profileShareTextForLocale(profile, locale),
      image: shareCardPathForLocale("profile", profile.username, undefined, locale),
      path: `/profile/${encodeURIComponent(profile.username)}`,
    };
  }

  static async list(listId: string, locale: Locale = DEFAULT_LOCALE): Promise<ShareMeta | null> {
    const list = await PublicShareReadService.getList(listId);
    if (!list) return null;
    return {
      kind: "list",
      ogType: "website",
      // By username, as the in-app List page (and its <head>) names the owner.
      ...listShareTextForLocale({ ...list, ownerName: list.ownerUsername }, locale),
      image: shareCardPathForLocale("list", list.id, list.version, locale),
      path: `/profile/${encodeURIComponent(list.ownerUsername)}/lists/${list.id}`,
    };
  }

  static async recap(
    username: string,
    year: number,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<ShareMeta | null> {
    const recap = await PublicShareReadService.getInterisWrap(username, year, locale);
    if (!recap) return null;
    return {
      kind: "recap",
      ogType: "website",
      ...recapShareTextForLocale(recap, locale),
      image: shareCardPathForLocale(
        "recap",
        `${recap.user.username}/${year}`,
        recapVersion(recap),
        locale,
      ),
      path: `/recap/${encodeURIComponent(recap.user.username)}/${year}`,
    };
  }

  static async film(tmdbId: number, locale: Locale = DEFAULT_LOCALE): Promise<ShareMeta | null> {
    const film = await PublicShareReadService.getFilm(tmdbId, { withRating: false, locale });
    if (!film) return null;
    return {
      kind: "film",
      ogType: "video.movie",
      ...mediaShareTextForLocale(film, locale),
      image: shareCardPathForLocale("movie", tmdbId, undefined, locale),
      path: `/movies/${tmdbId}`,
    };
  }

  static async series(
    tmdbId: number,
    seasonNumber?: number,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<ShareMeta | null> {
    const series = await PublicShareReadService.getSeries(tmdbId, { withRating: false, locale });
    if (!series) return null;
    const text = mediaShareTextForLocale(series, locale);
    const image = shareCardPathForLocale("serial", tmdbId, undefined, locale);
    if (seasonNumber === undefined) {
      return {
        kind: "series",
        ogType: "video.tv_show",
        ...text,
        image,
        path: `/serials/${tmdbId}`,
      };
    }

    if (series.numberOfSeasons !== null && seasonNumber > series.numberOfSeasons) return null;
    return {
      kind: "season",
      ogType: "video.tv_show",
      ...seasonShareTextForLocale(series, seasonNumber, locale),
      image,
      path: `/serials/${tmdbId}/season/${seasonNumber}`,
    };
  }

  static async person(
    role: "actor" | "director",
    slug: string,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<ShareMeta | null> {
    const person = await PublicShareReadService.getPerson(slug);
    if (!person) return null;
    return {
      kind: "person",
      ogType: "profile",
      ...personShareTextForLocale({ name: person.name, role }, locale),
      image: tmdbImageUrl(person.profilePath, "h632"),
      path: `/${role}/${encodeURIComponent(person.slug)}`,
    };
  }
}
