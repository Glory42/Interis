import type {
  SeriesArchivePeriod,
  SeriesArchiveSort,
  SeriesDetailReviewSort,
} from "@/features/tv/api";
import { localizedKey } from "@/features/locale/query-key";

export const seriesKeys = {
  all: ["serials"] as const,
  search: (query: string) => localizedKey("serials", "search", query),
  detail: (tmdbId: number) => localizedKey("serials", "detail", tmdbId),
  detailView: (tmdbId: number, reviewsSort: SeriesDetailReviewSort) =>
    localizedKey("serials", "detail-view", tmdbId, reviewsSort),
  // Prefix-only variant (no reviewsSort) - matches every sort variant for a
  // given series, for invalidations/cache lookups that don't care which sort
  // is currently cached.
  detailViewRoot: (tmdbId: number) =>
    localizedKey("serials", "detail-view", tmdbId),
  seasonDetail: (tmdbId: number, seasonNumber: number) =>
    localizedKey("serials", "season-detail", tmdbId, seasonNumber),
  // Prefix-only variant (no seasonNumber) - matches every cached season for
  // a series, e.g. for a series-level cascade patch/invalidation.
  seasonDetailRoot: (tmdbId: number) =>
    localizedKey("serials", "season-detail", tmdbId),
  interaction: (tmdbId: number) => ["serials", "interaction", tmdbId] as const,
  trending: () => localizedKey("serials", "trending"),
  // The signed-in viewer's own Up next / Airing soon.
  upNext: () => localizedKey("serials", "up-next"),
  recent: () => localizedKey("serials", "recent"),
  logs: (tmdbId: number) => localizedKey("serials", "logs", tmdbId),
  myLogs: () => localizedKey("serials", "my-logs"),
  archive: (
    genre: string,
    language: string,
    sort: SeriesArchiveSort,
    period: SeriesArchivePeriod,
    limit: number,
  ) =>
    localizedKey(
      "serials",
      "archive",
      genre,
      language,
      sort,
      period,
      limit,
    ),
};
