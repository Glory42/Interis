import type { ArchiveFilm } from "@/features/films/api";
import { translate } from "@/features/locale/i18n";
import type { ArchiveRatingSource } from "@/features/media/types";

export const getReleaseYearLabel = (movie: ArchiveFilm): string => {
  if (movie.releaseYear !== null) {
    return String(movie.releaseYear);
  }

  if (movie.releaseDate && movie.releaseDate.length >= 4) {
    return movie.releaseDate.slice(0, 4);
  }

  return translate("films.archive.unknownYear");
};

export const getFilmStateLabel = (movie: ArchiveFilm): string | null => {
  if (movie.viewerHasLogged) {
    return translate("films.archive.state.watched");
  }

  if (movie.viewerWatchlisted) {
    return translate("films.archive.state.queued");
  }

  return null;
};

export const getRating = (
  movie: ArchiveFilm,
  ratingSource: ArchiveRatingSource,
): number | null =>
  ratingSource === "tmdb" ? movie.tmdbRatingOutOfTen : movie.avgRatingOutOfTen;
