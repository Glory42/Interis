import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import type { FeedFilter, TrendingFilm } from "@/features/feed/types";
import {
  getGroupedFeed,
  getMyFeedSummary,
  getNetworkStats,
  getTrendingFilms,
  type FeedMediaTypeFilter,
} from "@/features/feed/api";
import { localizedKey } from "@/features/locale/query-key";

export const FEED_PAGE_SIZE = 15;

const toMediaTypeFilter = (filter: FeedFilter): FeedMediaTypeFilter | undefined => {
  if (filter === "movie") return "movie";
  if (filter === "serial") return "tv";
  return undefined;
};

export const feedKeys = {
  all: ["feed"] as const,
  // The Following Feed, every filter; feed-cache.ts patches and refreshes it by this prefix.
  groupedRoot: () => localizedKey("feed", "grouped"),
  grouped: (filter: FeedFilter = "all") =>
    localizedKey("feed", "grouped", filter),
  trending: () => localizedKey("feed", "trending"),
  meSummary: () => localizedKey("feed", "me-summary"),
  networkStats: () => localizedKey("feed", "network-stats"),
};

// Shared between useGroupedFeed and the route loader's prefetch so both use one key.
export const groupedFeedInfiniteQueryOptions = (filter: FeedFilter = "all") => ({
  queryKey: feedKeys.grouped(filter),
  queryFn: ({ signal, pageParam }: { signal: AbortSignal; pageParam: string | undefined }) =>
    getGroupedFeed(FEED_PAGE_SIZE, pageParam, toMediaTypeFilter(filter), { signal }),
  initialPageParam: undefined as string | undefined,
  getNextPageParam: (lastPage: Awaited<ReturnType<typeof getGroupedFeed>>) => lastPage.nextCursor ?? undefined,
});

export const useGroupedFeed = (filter: FeedFilter = "all", enabled = true) =>
  useInfiniteQuery({
    ...groupedFeedInfiniteQueryOptions(filter),
    enabled,
  });

// Shared with the home route loader so its prefetch can't drift onto a key nothing reads.
// One cached list for every caller; each slices its own limit, so landing, auth and home share one fetch.
export const trendingFilmsQueryOptions = () => ({
  queryKey: feedKeys.trending(),
  queryFn: ({ signal }: { signal: AbortSignal }) => getTrendingFilms({ signal }),
  staleTime: 15 * 60_000,
});

export const useTrendingNow = (limit = 3) =>
  useQuery({
    ...trendingFilmsQueryOptions(),
    select: (films: TrendingFilm[]) => films.slice(0, limit),
  });

export const useMyFeedSummary = (enabled = true) =>
  useQuery({
    queryKey: feedKeys.meSummary(),
    queryFn: ({ signal }) => getMyFeedSummary({ signal }),
    enabled,
  });

export const useNetworkStats = () =>
  useQuery({
    queryKey: feedKeys.networkStats(),
    queryFn: ({ signal }) => getNetworkStats({ signal }),
    staleTime: 300_000,
  });
