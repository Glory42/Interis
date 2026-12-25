import { DEFAULT_LOCALE } from "@interis/contracts";
import {
  discoverSeries as tmdbDiscover,
  getSeriesGenres,
  getTrendingSeriesPage,
  type TMDBDiscoverSeries,
  type TMDBDiscoverSeriesSortBy,
  type TMDBSeriesGenre,
} from "../../../../infrastructure/tmdb/tv";
import { toFeaturedSeries } from "../../helpers/tv-format.helper";
import { resolveArchiveGenreSelection } from "../../../media/helpers/media-archive-genres.helper";
import type { SeriesArchiveResponse } from "../../types/tv.types";
import { hydrateCreatorSignalsForItems } from "./tv-archive-creator-signal.service";
import {
  addViewerArchiveState,
  getArchivePeriodWindow,
  getTmdbMinVoteCountForPeriod,
  isSeriesInArchivePeriod,
  sortArchiveItems,
} from "./tv-archive-shared.helper";
import type { TvArchiveQueryInput } from "./tv-archive.types";
import {
  getLocalArchiveAggregatesByTmdbIds,
  mapTmdbArchiveSeries,
} from "./tv-archive-mapper.helper";

// Bounds how far a "trending" request walks TMDB pages (20 items each), so a deep
// ?page= or a rare genre filter can't fan out into hundreds of sequential fetches.
const MAX_TRENDING_SCAN_PAGES = 25;

const filterArchiveItemsByGenreAndLanguage = (
  items: SeriesArchiveResponse["items"],
  input: {
    selectedGenreId: number | null;
    selectedLanguage: string | null;
  },
): SeriesArchiveResponse["items"] => {
  const selectedLanguageLower = input.selectedLanguage?.toLowerCase() ?? null;

  return items.filter((item) => {
    const matchesGenre =
      input.selectedGenreId !== null
        ? item.genres.some((genre) => genre.id === input.selectedGenreId)
        : true;

    const matchesLanguage = selectedLanguageLower
      ? item.languageCode?.toLowerCase() === selectedLanguageLower
      : true;

    return matchesGenre && matchesLanguage;
  });
};

export const getArchiveFromTmdb = async (
  input: TvArchiveQueryInput,
): Promise<SeriesArchiveResponse> => {
  const locale = input.locale ?? DEFAULT_LOCALE;
  const [availableTmdbGenres, englishGenresResult] = await Promise.all([
    getSeriesGenres(locale),
    locale === DEFAULT_LOCALE
      ? Promise.resolve(null)
      : getSeriesGenres(DEFAULT_LOCALE).catch(() => null),
  ]);
  const englishTmdbGenres =
    locale === DEFAULT_LOCALE ? availableTmdbGenres : (englishGenresResult ?? availableTmdbGenres);
  const genreById = new Map<number, TMDBSeriesGenre>(
    availableTmdbGenres.map((genre) => [genre.id, genre]),
  );

  const matchedGenre = resolveArchiveGenreSelection(
    input.selectedGenre,
    availableTmdbGenres,
    englishTmdbGenres,
  );

  if (input.selectedGenre && !matchedGenre) {
    return {
      totalCount: 0,
      filteredCount: 0,
      selectedGenre: input.selectedGenre,
      selectedLanguage: input.selectedLanguage,
      selectedSort: input.sortBy,
      selectedPeriod: input.selectedPeriod,
      featuredSeries: null,
      availableGenres: availableTmdbGenres.map((genre) => ({
        id: genre.id,
        name: genre.name,
        count: null,
      })),
      page: input.page,
      limit: input.limit,
      hasMore: false,
      nextPage: null,
      items: [],
    };
  }

  // TMDB discover title ordering stays on TMDB's original_title.asc/original-name
  // order; locale collation applies only to in-memory/local archive sorts.
  const tmdbSortBy: TMDBDiscoverSeriesSortBy =
    input.sortBy === "trending"
      ? "popularity.desc"
      : input.sortBy === "first_air_desc"
        ? "first_air_date.desc"
        : input.sortBy === "first_air_asc"
          ? "first_air_date.asc"
          : input.sortBy === "rating_tmdb_desc"
            ? "vote_average.desc"
          : "name.asc";

  if (input.sortBy === "trending") {
    const startIndex = (input.page - 1) * input.limit;
    const endIndex = startIndex + input.limit;

    let tmdbPage = 1;
    let tmdbTotalPages = 1;
    let tmdbTotalResults = 0;

    // Filter on the raw TMDB mapping (genre/language don't need local data), then only
    // touch the DB / creator lookups for the slice actually returned.
    const filteredTrendingSeries: TMDBDiscoverSeries[] = [];
    const scanPageLimit = () => Math.min(tmdbTotalPages, MAX_TRENDING_SCAN_PAGES);

    while (tmdbPage <= scanPageLimit() && filteredTrendingSeries.length <= endIndex) {
      const trendingPage =
        locale === DEFAULT_LOCALE
          ? await getTrendingSeriesPage("week", { page: tmdbPage, limit: 20 })
          : await getTrendingSeriesPage(
              "week",
              { page: tmdbPage, limit: 20 },
              locale,
            );

      tmdbTotalPages = trendingPage.totalPages;
      tmdbTotalResults = trendingPage.totalResults;

      if (trendingPage.results.length === 0) {
        break;
      }

      for (const series of trendingPage.results) {
        const [matching] = filterArchiveItemsByGenreAndLanguage(
          [mapTmdbArchiveSeries(series, genreById, undefined)],
          {
            selectedGenreId: matchedGenre?.id ?? null,
            selectedLanguage: input.selectedLanguage,
          },
        );
        if (matching) {
          filteredTrendingSeries.push(series);
        }
      }
      tmdbPage += 1;
    }

    const pageSeries = filteredTrendingSeries.slice(startIndex, endIndex);
    const localAggregateByTmdbId = await getLocalArchiveAggregatesByTmdbIds(
      pageSeries.map((series) => series.id),
    );
    const pageItems = await hydrateCreatorSignalsForItems(
      pageSeries.map((series) =>
        mapTmdbArchiveSeries(series, genreById, localAggregateByTmdbId.get(series.id)),
      ),
      { isCachedLocally: (tmdbId) => localAggregateByTmdbId.has(tmdbId), locale },
    );
    const pageItemsWithViewerState = await addViewerArchiveState(
      input.viewerUserId,
      pageItems,
    );

    const hasActiveTrendingFilters =
      matchedGenre !== null || input.selectedLanguage !== null;
    const scannedAllTrendingPages = tmdbPage > scanPageLimit();
    const reachableTrendingResults = Math.min(
      tmdbTotalResults,
      MAX_TRENDING_SCAN_PAGES * 20,
    );
    const hasMore = hasActiveTrendingFilters
      ? filteredTrendingSeries.length > endIndex || !scannedAllTrendingPages
      : endIndex < reachableTrendingResults;
    const filteredCount = hasActiveTrendingFilters
      ? scannedAllTrendingPages
        ? filteredTrendingSeries.length
        : Math.max(
            filteredTrendingSeries.length,
            startIndex + pageItemsWithViewerState.length + (hasMore ? 1 : 0),
          )
      : tmdbTotalResults;

    return {
      totalCount: tmdbTotalResults,
      filteredCount,
      selectedGenre: matchedGenre?.name ?? input.selectedGenre,
      selectedLanguage: input.selectedLanguage,
      selectedSort: input.sortBy,
      selectedPeriod: input.selectedPeriod,
      featuredSeries: toFeaturedSeries(pageItemsWithViewerState),
      availableGenres: availableTmdbGenres.map((genre) => ({
        id: genre.id,
        name: genre.name,
        count: null,
      })),
      page: input.page,
      limit: input.limit,
      hasMore,
      nextPage: hasMore ? input.page + 1 : null,
      items: pageItemsWithViewerState,
    };
  }

  const periodWindow = getArchivePeriodWindow(input.selectedPeriod);
  const tmdbMinVoteCount = getTmdbMinVoteCountForPeriod(input.selectedPeriod, input.sortBy);

  const discoverInput = {
    page: input.page,
    limit: input.limit,
    genreId: matchedGenre?.id,
    languageCode: input.selectedLanguage ?? undefined,
    firstAirDateGte: periodWindow.firstAirDateGte ?? undefined,
    firstAirDateLte: periodWindow.firstAirDateLte ?? undefined,
    minVoteCount: tmdbMinVoteCount,
    sortBy: tmdbSortBy,
  };
  const discovered =
    locale === DEFAULT_LOCALE
      ? await tmdbDiscover(discoverInput)
      : await tmdbDiscover(discoverInput, locale);

  const localAggregateByTmdbId = await getLocalArchiveAggregatesByTmdbIds(
    discovered.results.map((series) => series.id),
  );

  const mappedItems = discovered.results.map((series) =>
    mapTmdbArchiveSeries(series, genreById, localAggregateByTmdbId.get(series.id)),
  );

  const items = await hydrateCreatorSignalsForItems(mappedItems, {
    isCachedLocally: (tmdbId) => localAggregateByTmdbId.has(tmdbId),
    locale,
  });

  const periodFilteredItems = items.filter((item) =>
    isSeriesInArchivePeriod(item, input.selectedPeriod, periodWindow),
  );

  const genreFilteredItems = matchedGenre
    ? periodFilteredItems.filter((item) =>
        item.genres.some((genre) => genre.id === matchedGenre.id),
      )
    : periodFilteredItems;

  const selectedLanguageLower = input.selectedLanguage?.toLowerCase() ?? null;
  const filteredItems = selectedLanguageLower
    ? genreFilteredItems.filter(
        (item) => item.languageCode?.toLowerCase() === selectedLanguageLower,
      )
    : genreFilteredItems;

  const sortedItems = sortArchiveItems(filteredItems, input.sortBy, locale);
  const pageItemsWithViewerState = await addViewerArchiveState(
    input.viewerUserId,
    sortedItems,
  );
  const hasMore = discovered.page < discovered.totalPages;

  return {
    totalCount: discovered.totalResults,
    filteredCount: discovered.totalResults,
    selectedGenre: matchedGenre?.name ?? input.selectedGenre,
    selectedLanguage: input.selectedLanguage,
    selectedSort: input.sortBy,
    selectedPeriod: input.selectedPeriod,
    featuredSeries: toFeaturedSeries(pageItemsWithViewerState),
    availableGenres: availableTmdbGenres.map((genre) => ({
      id: genre.id,
      name: genre.name,
      count: null,
    })),
    page: discovered.page,
    limit: input.limit,
    hasMore,
    nextPage: hasMore ? discovered.page + 1 : null,
    items: pageItemsWithViewerState,
  };
};
