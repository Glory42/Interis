import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import { getSeriesDetails as tmdbGetDetails } from "../../../../infrastructure/tmdb/tv";
import { createCachedTmdbFetcher } from "../../../../infrastructure/tmdb/tmdb-cache.helper";
import { normalizeTmdbSeriesDetail } from "../../helpers/tv-normalization.helper";
import { TvCacheRepository } from "../../repositories/tv-cache.repository";
import type { SeriesArchiveItem } from "../../types/tv.types";

type TmdbCreatorSignal = {
  creator: string | null;
  network: string | null;
};

// Bounded TTL cache (was an unbounded module Map). Archive browsing no longer inserts
// tv_series rows - it only backfills a missing creator on series already cached locally.
const getTmdbCreatorSignalByTmdbId = createCachedTmdbFetcher(
  async (
    tmdbId: number,
    locale: Locale = DEFAULT_LOCALE,
  ): Promise<TmdbCreatorSignal> => {
    const detail = await tmdbGetDetails(tmdbId, locale).catch(() => null);
    if (!detail) {
      return { creator: null, network: null };
    }

    const normalizedDetail = normalizeTmdbSeriesDetail(detail);
    return { creator: normalizedDetail.creator, network: normalizedDetail.network };
  },
  {
    keyFn: (tmdbId: number, locale: Locale = DEFAULT_LOCALE) => `${tmdbId}:${locale}`,
  },
);

export const hydrateCreatorSignalsForItems = async (
  items: SeriesArchiveItem[],
  options: { isCachedLocally: (tmdbId: number) => boolean; locale?: Locale },
): Promise<SeriesArchiveItem[]> => {
  const missingCreatorItems = items.filter((item) => item.creator === null);
  if (missingCreatorItems.length === 0) {
    return items;
  }
  const locale = options.locale ?? DEFAULT_LOCALE;

  const creatorSignalEntries = await Promise.all(
    missingCreatorItems.map(async (item) => {
      const signal = await getTmdbCreatorSignalByTmdbId(item.tmdbId, locale);
      if (signal.creator !== null && options.isCachedLocally(item.tmdbId)) {
        await TvCacheRepository.fillMissingCreatorByTmdbId(item.tmdbId, signal).catch(
          () => undefined,
        );
      }
      return [item.tmdbId, signal] as const;
    }),
  );

  const creatorSignalByTmdbId = new Map(creatorSignalEntries);

  return items.map((item) => {
    const signal = creatorSignalByTmdbId.get(item.tmdbId);
    if (!signal) {
      return item;
    }

    return {
      ...item,
      creator: signal.creator ?? item.creator,
      network: signal.network ?? item.network,
    };
  });
};
