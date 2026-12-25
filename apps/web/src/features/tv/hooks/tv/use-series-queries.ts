import { useCallback, useState } from "react";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import {
  getMySeriesLogs,
  getRecentSeries,
  getSeriesArchive,
  getSeriesByTmdbId,
  getSeriesDetail,
  getSeriesInteraction,
  getSeriesLogs,
  getSeriesReviews,
  getSeriesSeasonDetail,
  getTrendingSeries,
  searchSeries,
  type SeriesArchivePeriod,
  type SeriesArchiveSort,
  type SeriesDetailReviewItem,
  type SeriesDetailReviewSort,
} from "@/features/tv/api";
import { seriesKeys } from "./query-keys";

export const useSeriesSearch = (query: string) =>
  useQuery({
    queryKey: seriesKeys.search(query),
    queryFn: ({ signal }) => searchSeries(query, { signal }),
    enabled: query.trim().length >= 2,
  });

// Series metadata (title/poster/overview/genres/season-episode counts) is
// TMDB-backed and rarely changes within a session, so this can outlive the
// 2-minute global default.
const SERIES_DETAIL_STALE_TIME_MS = 300_000;

export const useSeriesDetail = (tmdbId: number, enabled = true) =>
  useQuery({
    queryKey: seriesKeys.detail(tmdbId),
    queryFn: ({ signal }) => getSeriesByTmdbId(tmdbId, { signal }),
    enabled,
    staleTime: SERIES_DETAIL_STALE_TIME_MS,
  });

export const useSeriesDetailView = (
  tmdbId: number,
  reviewsSort: SeriesDetailReviewSort,
  enabled = true,
) =>
  useQuery({
    queryKey: seriesKeys.detailView(tmdbId, reviewsSort),
    // Bundles reviews/ratingBreakdown alongside static series fields, so it
    // stays on the global 2-minute staleTime — those change too often to treat
    // as long-lived.
    queryFn: ({ signal }) => getSeriesDetail(tmdbId, { reviewsSort }, { signal }),
    enabled,
  });

// Series-level only, mirrors useMovieReviewsLoadMore.
// Remount (e.g. `key={reviewsSort}`) when reviewsSort changes.
export const useSeriesReviewsLoadMore = (
  tmdbId: number,
  sort: SeriesDetailReviewSort,
  limit: number,
  initialHasMore: boolean,
) => {
  const [extraItems, setExtraItems] = useState<SeriesDetailReviewItem[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [isLoading, setIsLoading] = useState(false);

  const loadMore = useCallback(async () => {
    if (isLoading || !hasMore) {
      return;
    }

    setIsLoading(true);
    try {
      const nextPage = page + 1;
      const response = await getSeriesReviews(tmdbId, { sort, page: nextPage, limit });
      setExtraItems((previous) => [...previous, ...response.items]);
      setPage(nextPage);
      setHasMore(response.hasMore);
    } finally {
      setIsLoading(false);
    }
  }, [tmdbId, sort, limit, page, hasMore, isLoading]);

  return { extraItems, loadMore, isLoading, hasMore };
};

export const useSeriesInteraction = (tmdbId: number, enabled = true) =>
  useQuery({
    queryKey: seriesKeys.interaction(tmdbId),
    queryFn: () => getSeriesInteraction(tmdbId),
    enabled,
  });

export const useSeriesSeasonDetail = (
  tmdbId: number,
  seasonNumber: number,
  enabled = true,
) =>
  useQuery({
    queryKey: seriesKeys.seasonDetail(tmdbId, seasonNumber),
    queryFn: ({ signal }) => getSeriesSeasonDetail(tmdbId, seasonNumber, { signal }),
    // Episode data is TMDB's; the viewer's own marks are refreshed by their mutations.
    staleTime: 10 * 60_000,
    enabled,
  });

export const trendingSeriesQueryOptions = () => ({
  queryKey: seriesKeys.trending(),
  queryFn: ({ signal }: { signal: AbortSignal }) => getTrendingSeries({ signal }),
  staleTime: 15 * 60_000,
});

export const useTrendingSeries = () => useQuery(trendingSeriesQueryOptions());

export const useRecentSeries = () =>
  useQuery({
    queryKey: seriesKeys.recent(),
    queryFn: ({ signal }) => getRecentSeries({ signal }),
  });

export const useSeriesLogs = (tmdbId: number, enabled = true) =>
  useQuery({
    queryKey: seriesKeys.logs(tmdbId),
    queryFn: ({ signal }) => getSeriesLogs(tmdbId, { signal }),
    enabled,
  });

export const useMySeriesLogs = () =>
  useQuery({
    queryKey: seriesKeys.myLogs(),
    queryFn: getMySeriesLogs,
  });

export const useSeriesArchive = (
  genre: string,
  language: string,
  sort: SeriesArchiveSort,
  period: SeriesArchivePeriod,
  limit: number,
) =>
  useInfiniteQuery({
    queryKey: seriesKeys.archive(genre, language, sort, period, limit),
    initialPageParam: 1,
    queryFn: ({ signal, pageParam }) => {
      const page = typeof pageParam === "number" ? pageParam : 1;

      return getSeriesArchive(
        {
          genre,
          language,
          sort,
          period,
          page,
          limit,
        },
        { signal },
      );
    },
    getNextPageParam: (lastPage) => lastPage.nextPage ?? undefined,
  });
