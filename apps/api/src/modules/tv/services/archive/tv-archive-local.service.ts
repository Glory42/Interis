import { DEFAULT_LOCALE } from "@interis/contracts";
import { createTtlCache } from "../../../../infrastructure/cache/ttl-cache.helper";
import { toFeaturedSeries } from "../../helpers/tv-format.helper";
import { TvArchiveRepository } from "../../repositories/tv-archive.repository";
import type { SeriesArchiveResponse } from "../../types/tv.types";
import {
  addViewerArchiveState,
  getArchivePeriodWindow,
  isSeriesInArchivePeriod,
  sortArchiveItems,
  toAvailableGenresFromItems,
} from "./tv-archive-shared.helper";
import type { TvArchiveQueryInput } from "./tv-archive.types";
import { toArchiveItemFromLocalRow } from "./tv-archive-mapper.helper";
import {
  applyArchiveTranslationOverlays,
  localizeLocalArchiveGenres,
} from "../../../media/helpers/media-archive-localization.helper";
import { resolveArchiveGenreSelection } from "../../../media/helpers/media-archive-genres.helper";

// Community ordering of the archive can lag; the scan reads every cached title.
const LOCAL_ARCHIVE_CACHE_TTL_MS = 10 * 60 * 1000;

// Caches the full unbounded catalog scan so concurrent browsing shares one DB read.
const getCachedLocalArchiveRows = createTtlCache(
  () => TvArchiveRepository.getLocalArchiveRows(),
  { ttlMs: LOCAL_ARCHIVE_CACHE_TTL_MS, keyFn: () => "all" },
);

export const getArchiveFromLocalCache = async (
  input: TvArchiveQueryInput,
): Promise<SeriesArchiveResponse> => {
  const rows = await getCachedLocalArchiveRows();
  const locale = input.locale ?? DEFAULT_LOCALE;
  const canonicalItems = rows.map((row) => toArchiveItemFromLocalRow(row));
  const localizedTitleItems = await applyArchiveTranslationOverlays(
    locale,
    "tv",
    canonicalItems,
  );
  const { items: allItems, localizedCatalog, englishCatalog } =
    await localizeLocalArchiveGenres("tv", locale, localizedTitleItems);

  const effectivePeriod =
    input.sortBy === "trending" ? "all_time" : input.selectedPeriod;
  const periodWindow = getArchivePeriodWindow(effectivePeriod);
  const periodFilteredItems = allItems.filter((item) =>
    isSeriesInArchivePeriod(item, effectivePeriod, periodWindow),
  );

  const matchedGenre = resolveArchiveGenreSelection(
    input.selectedGenre,
    localizedCatalog,
    englishCatalog,
  );
  const selectedGenreLower = input.selectedGenre?.toLowerCase() ?? null;
  const genreFilteredItems = selectedGenreLower
    ? periodFilteredItems.filter((item) => {
        if (matchedGenre) {
          return item.genres.some((genre) => genre.id === matchedGenre.id);
        }
        if (localizedCatalog.length === 0 && englishCatalog.length === 0) {
          return item.genres.some(
            (genre) => genre.name.toLowerCase() === selectedGenreLower,
          );
        }
        return false;
      })
    : periodFilteredItems;

  const selectedLanguageLower = input.selectedLanguage?.toLowerCase() ?? null;
  const filteredItems = selectedLanguageLower
    ? genreFilteredItems.filter(
        (item) => item.languageCode?.toLowerCase() === selectedLanguageLower,
      )
    : genreFilteredItems;

  const sortedItems = sortArchiveItems(filteredItems, input.sortBy, locale);

  const startIndex = (input.page - 1) * input.limit;
  const pageItems = sortedItems.slice(startIndex, startIndex + input.limit);
  const pageItemsWithViewerState = await addViewerArchiveState(
    input.viewerUserId,
    pageItems,
  );
  const hasMore = startIndex + input.limit < sortedItems.length;

  return {
    totalCount: allItems.length,
    filteredCount: sortedItems.length,
    selectedGenre: matchedGenre?.name ?? input.selectedGenre,
    selectedLanguage: input.selectedLanguage,
    selectedSort: input.sortBy,
    selectedPeriod: input.selectedPeriod,
    featuredSeries: toFeaturedSeries(pageItemsWithViewerState),
    availableGenres: toAvailableGenresFromItems(periodFilteredItems),
    page: input.page,
    limit: input.limit,
    hasMore,
    nextPage: hasMore ? input.page + 1 : null,
    items: pageItemsWithViewerState,
  };
};
