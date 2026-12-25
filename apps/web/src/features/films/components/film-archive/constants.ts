import type { FilmArchivePeriod, FilmArchiveSort } from "@/features/films/api";
import { translate } from "@/features/locale/i18n";
import {
  ARCHIVE_PAGE_SIZE,
  languageOptions,
  periodOptions,
} from "@/features/media/constants";
import { FILM_MODULE_STYLES } from "@/features/media/styles";

export { ARCHIVE_PAGE_SIZE, languageOptions, periodOptions, FILM_MODULE_STYLES };

export const getFilmSortOptions = (): Array<{
  value: FilmArchiveSort;
  label: string;
}> => [
  { value: "trending", label: translate("films.archive.sort.trending") },
  { value: "release_desc", label: translate("films.archive.sort.releaseDesc") },
  { value: "release_asc", label: translate("films.archive.sort.releaseAsc") },
  { value: "logs_desc", label: translate("films.archive.sort.logsDesc") },
  { value: "rating_user_desc", label: translate("films.archive.sort.ratingUserDesc") },
  { value: "rating_tmdb_desc", label: translate("films.archive.sort.ratingTmdbDesc") },
  { value: "title_asc", label: translate("films.archive.sort.titleAsc") },
];

export type { FilmArchivePeriod };
