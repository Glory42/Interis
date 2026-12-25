import {
  getFilmCredits,
  getFilmDetails,
  getSimilarFilms,
  type TMDBFilmDetail,
} from "../../../infrastructure/tmdb/films";
import { getFilmDetailsForLanguage } from "../../../infrastructure/tmdb/films-read.helper";

// Seam for gather()'s TMDB reads - getDetail() defaults to the real
// client below, tests can inject a fake to drive TMDB-down paths.
export type FilmsDetailTmdbClient = {
  getDetails: typeof getFilmDetails;
  getCredits: typeof getFilmCredits;
  getSimilar: typeof getSimilarFilms;
  getOriginalLanguageDetails?: (tmdbId: number, language: string) => Promise<TMDBFilmDetail>;
};

export const defaultFilmsDetailTmdbClient: FilmsDetailTmdbClient = {
  getDetails: getFilmDetails,
  getCredits: getFilmCredits,
  getSimilar: getSimilarFilms,
  getOriginalLanguageDetails: getFilmDetailsForLanguage,
};
