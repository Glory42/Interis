import { DEFAULT_LOCALE } from "@interis/contracts";
import {
  discoverFilms as tmdbDiscover,
  getFilmGenres,
  getTrendingFilmsPage,
  type TMDBDiscoverFilm,
  type TMDBDiscoverSortBy,
  type TMDBFilmGenre,
} from "../../../../infrastructure/tmdb/films";
import { resolveArchiveGenreSelection } from "../../../media/helpers/media-archive-genres.helper";
import { toFeaturedFilm } from "../../helpers/films-format.helper";
import { FilmsRepository } from "../../repositories/films.repository";
import type { FilmArchiveResponse } from "../../types/films.types";
import {
  getArchivePeriodWindow,
  getTmdbMinVoteCountForPeriod,
  sortLocalArchiveItems,
} from "./films-archive-shared.helper";
import type { FilmsArchiveQueryInput } from "./films-archive.types";
import {
  getLocalArchiveAggregatesByTmdbIds,
  mapTmdbArchiveFilm,
} from "./films-archive-mapper.helper";
import { enrichMissingDirectors } from "./films-director-enricher.helper";

// Bounds how far a "trending" request walks TMDB pages (20 items each), so a deep
// ?page= or a rare genre filter can't fan out into hundreds of sequential fetches.
const MAX_TRENDING_SCAN_PAGES = 25;

const filterArchiveItemsByGenreAndLanguage = (
  items: FilmArchiveResponse["items"],
  input: {
    selectedGenreId: number | null;
    selectedLanguage: string | null;
  },
): FilmArchiveResponse["items"] => {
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

const addViewerArchiveState = async (
  viewerUserId: string | null,
  pageItems: FilmArchiveResponse["items"],
): Promise<FilmArchiveResponse["items"]> => {
  if (!viewerUserId || pageItems.length === 0) {
    return pageItems;
  }

  const tmdbIds = pageItems.map((item) => item.tmdbId);
  const [viewerLoggedTmdbIds, viewerWatchlistedTmdbIds] = await Promise.all([
    FilmsRepository.getViewerLoggedTmdbIds(viewerUserId, tmdbIds),
    FilmsRepository.getViewerWatchlistedTmdbIds(viewerUserId, tmdbIds),
  ]);

  const viewerLoggedTmdbIdSet = new Set<number>(viewerLoggedTmdbIds);
  const viewerWatchlistedTmdbIdSet = new Set<number>(viewerWatchlistedTmdbIds);

  return pageItems.map((item) => ({
    ...item,
    viewerHasLogged: viewerLoggedTmdbIdSet.has(item.tmdbId),
    viewerWatchlisted: viewerWatchlistedTmdbIdSet.has(item.tmdbId),
  }));
};

export const getArchiveFromTmdbCatalog = async (
  input: FilmsArchiveQueryInput,
): Promise<FilmArchiveResponse> => {
  const locale = input.locale ?? DEFAULT_LOCALE;
  const [availableTmdbGenres, englishGenresResult] = await Promise.all([
    getFilmGenres(locale),
    locale === DEFAULT_LOCALE
      ? Promise.resolve(null)
      : getFilmGenres(DEFAULT_LOCALE).catch(() => null),
  ]);
  const englishTmdbGenres =
    locale === DEFAULT_LOCALE ? availableTmdbGenres : (englishGenresResult ?? availableTmdbGenres);
  const genreById = new Map<number, TMDBFilmGenre>(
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
      featuredMovie: null,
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
  const tmdbSortBy: TMDBDiscoverSortBy =
    input.sortBy === "trending"
      ? "popularity.desc"
      : input.sortBy === "rating_tmdb_desc"
        ? "vote_average.desc"
      : input.sortBy === "release_asc"
        ? "primary_release_date.asc"
        : input.sortBy === "title_asc"
          ? "original_title.asc"
          : "primary_release_date.desc";

  if (input.sortBy === "trending") {
    const startIndex = (input.page - 1) * input.limit;
    const endIndex = startIndex + input.limit;

    let tmdbPage = 1;
    let tmdbTotalPages = 1;
    let tmdbTotalResults = 0;

    // Filter on the raw TMDB mapping (genre/language don't need local data), then only
    // touch the DB for the slice actually returned - not for every scanned TMDB page.
    const filteredTrendingMovies: Array<{
      movie: TMDBDiscoverFilm;
      item: FilmArchiveResponse["items"][number];
    }> = [];
    const scanPageLimit = () => Math.min(tmdbTotalPages, MAX_TRENDING_SCAN_PAGES);

    while (tmdbPage <= scanPageLimit() && filteredTrendingMovies.length <= endIndex) {
      const trendingPage =
        locale === DEFAULT_LOCALE
          ? await getTrendingFilmsPage("week", { page: tmdbPage, limit: 20 })
          : await getTrendingFilmsPage(
              "week",
              { page: tmdbPage, limit: 20 },
              locale,
            );

      tmdbTotalPages = trendingPage.totalPages;
      tmdbTotalResults = trendingPage.totalResults;

      if (trendingPage.results.length === 0) {
        break;
      }

      for (const movie of trendingPage.results) {
        const item = mapTmdbArchiveFilm(movie, genreById, undefined);
        const [matching] = filterArchiveItemsByGenreAndLanguage([item], {
          selectedGenreId: matchedGenre?.id ?? null,
          selectedLanguage: input.selectedLanguage,
        });
        if (matching) {
          filteredTrendingMovies.push({ movie, item: matching });
        }
      }
      tmdbPage += 1;
    }

    const pageMovies = filteredTrendingMovies
      .slice(startIndex, endIndex)
      .map((entry) => entry.movie);
    const localAggregateByTmdbId = await getLocalArchiveAggregatesByTmdbIds(
      pageMovies.map((movie) => movie.id),
    );
    const pageItems = await enrichMissingDirectors(
      pageMovies.map((movie) =>
        mapTmdbArchiveFilm(movie, genreById, localAggregateByTmdbId.get(movie.id)),
      ),
      { shouldPersist: (tmdbId) => localAggregateByTmdbId.has(tmdbId) },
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
      ? filteredTrendingMovies.length > endIndex || !scannedAllTrendingPages
      : endIndex < reachableTrendingResults;
    const filteredCount = hasActiveTrendingFilters
      ? scannedAllTrendingPages
        ? filteredTrendingMovies.length
        : Math.max(
            filteredTrendingMovies.length,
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
      featuredMovie: toFeaturedFilm(pageItemsWithViewerState),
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
    releaseDateGte: periodWindow.releaseDateGte ?? undefined,
    releaseDateLte: periodWindow.releaseDateLte ?? undefined,
    minVoteCount: tmdbMinVoteCount,
    sortBy: tmdbSortBy,
  };
  const discovered =
    locale === DEFAULT_LOCALE
      ? await tmdbDiscover(discoverInput)
      : await tmdbDiscover(discoverInput, locale);

  const tmdbIds = discovered.results.map((movie) => movie.id);
  const localAggregateByTmdbId = await getLocalArchiveAggregatesByTmdbIds(tmdbIds);

  const pageItems = discovered.results.map((movie) =>
    mapTmdbArchiveFilm(movie, genreById, localAggregateByTmdbId.get(movie.id)),
  );

  const pageItemsWithDirector = await enrichMissingDirectors(pageItems, {
    shouldPersist: (tmdbId) => localAggregateByTmdbId.has(tmdbId),
  });

  const pageItemsWithViewerState = await addViewerArchiveState(
    input.viewerUserId,
    pageItemsWithDirector,
  );

  // TMDB's discover API only sorts by raw vote_average, so a title barely
  // above the vote_count floor can still outrank a much more widely-voted
  // classic within the same page (e.g. 300 votes at 9.1 vs 30k votes at
  // 8.7). Re-sorting the fetched page by the weighted rating corrects
  // ordering within the page; the floor above bounds how much noise can
  // enter the candidate set in the first place.
  const finalPageItems =
    input.sortBy === "rating_tmdb_desc"
      ? sortLocalArchiveItems(pageItemsWithViewerState, input.sortBy, locale)
      : pageItemsWithViewerState;

  const hasMore = discovered.page < discovered.totalPages;

  return {
    totalCount: discovered.totalResults,
    filteredCount: discovered.totalResults,
    selectedGenre: matchedGenre?.name ?? input.selectedGenre,
    selectedLanguage: input.selectedLanguage,
    selectedSort: input.sortBy,
    selectedPeriod: input.selectedPeriod,
    featuredMovie: toFeaturedFilm(finalPageItems),
    availableGenres: availableTmdbGenres.map((genre) => ({
      id: genre.id,
      name: genre.name,
      count: null,
    })),
    page: discovered.page,
    limit: input.limit,
    hasMore,
    nextPage: hasMore ? discovered.page + 1 : null,
    items: finalPageItems,
  };
};
