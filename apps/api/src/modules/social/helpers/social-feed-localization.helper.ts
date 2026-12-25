import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import type { MediaTitleRef } from "../../media/helpers/media-nested-localization.helper";
import {
  loadMediaOverlays,
  localizeTitleValue,
  type MediaOverlayMap,
} from "../../media/helpers/media-nested-localization.helper";
import type { FeedFilm, FeedItem, FeedRow, FeedTitleGroup } from "../types/social-feed.types";

const filmRef = (film: Pick<FeedFilm, "mediaType" | "tmdbId">): MediaTitleRef => ({
  mediaType: film.mediaType === "tv" ? "tv" : "movie",
  tmdbId: film.tmdbId,
});

const localizeFilm = (
  film: FeedFilm | null,
  locale: Locale,
  overlays: MediaOverlayMap,
): FeedFilm | null => {
  if (!film) {
    return null;
  }
  const mediaType = film.mediaType === "tv" ? "tv" : "movie";
  const localized = localizeTitleValue({
    locale,
    overlays,
    mediaType,
    tmdbId: film.tmdbId,
    title: film.title,
  });
  return {
    ...film,
    title: localized.title ?? film.title,
    translationFallback: localized.translationFallback,
  };
};

const collectGroupRefs = (group: FeedTitleGroup, refs: MediaTitleRef[]): void => {
  refs.push(filmRef(group.movie));
};

const collectRowRefs = (row: FeedRow, refs: MediaTitleRef[]): void => {
  if (row.kind === "title") {
    collectGroupRefs(row.group, refs);
    return;
  }
  if (row.kind === "activity") {
    if (row.item.movie) {
      refs.push(filmRef(row.item.movie));
    }
    return;
  }
  if (row.kind === "titles") {
    refs.push(...row.titles.map(filmRef));
    return;
  }
  if (row.kind === "episodes") {
    refs.push(filmRef(row.movie));
    for (const group of row.groups) {
      collectGroupRefs(group, refs);
    }
  }
};

const localizeGroup = (
  group: FeedTitleGroup,
  locale: Locale,
  overlays: MediaOverlayMap,
): FeedTitleGroup => ({
  ...group,
  movie: localizeFilm(group.movie, locale, overlays) ?? group.movie,
});

const localizeFeedItem = (
  item: FeedItem,
  locale: Locale,
  overlays: MediaOverlayMap,
): FeedItem => ({
  ...item,
  movie: localizeFilm(item.movie, locale, overlays),
});

export const localizeFeedRows = async (
  rows: FeedRow[],
  locale: Locale = DEFAULT_LOCALE,
): Promise<FeedRow[]> => {
  if (locale === DEFAULT_LOCALE || rows.length === 0) {
    return rows;
  }
  const refs: MediaTitleRef[] = [];
  for (const row of rows) {
    collectRowRefs(row, refs);
  }
  const overlays = await loadMediaOverlays(locale, refs);

  return rows.map((row) => {
    if (row.kind === "title") {
      return { ...row, group: localizeGroup(row.group, locale, overlays) };
    }
    if (row.kind === "activity") {
      return {
        ...row,
        item: localizeFeedItem(row.item, locale, overlays),
      };
    }
    if (row.kind === "titles") {
      return {
        ...row,
        titles: row.titles.map(
          (film) => localizeFilm(film, locale, overlays) ?? film,
        ),
      };
    }
    if (row.kind === "episodes") {
      return {
        ...row,
        movie: localizeFilm(row.movie, locale, overlays) ?? row.movie,
        groups: row.groups.map((group) => localizeGroup(group, locale, overlays)),
      };
    }
    return row;
  });
};

export const localizeFeedItems = async (
  items: FeedItem[],
  locale: Locale = DEFAULT_LOCALE,
): Promise<FeedItem[]> => {
  if (locale === DEFAULT_LOCALE || items.length === 0) {
    return items;
  }
  const refs = items.flatMap((item) =>
    item.movie ? [filmRef(item.movie)] : [],
  );
  const overlays = await loadMediaOverlays(locale, refs);
  return items.map((item) => localizeFeedItem(item, locale, overlays));
};
