import type { SeriesArchiveSort } from "@/features/tv/api";
import { ARCHIVE_PAGE_SIZE } from "@/features/media/constants";
import { SERIES_MODULE_STYLES } from "@/features/media/styles";
import { translate } from "@/features/locale/i18n";

export { ARCHIVE_PAGE_SIZE, SERIES_MODULE_STYLES };

export const getSortOptions = (): Array<{ value: SeriesArchiveSort; label: string }> => [
  { value: "trending", label: translate("tvArchive.sort.trending") },
  { value: "first_air_desc", label: translate("tvArchive.sort.firstAirDesc") },
  { value: "first_air_asc", label: translate("tvArchive.sort.firstAirAsc") },
  { value: "logs_desc", label: translate("tvArchive.sort.logsDesc") },
  { value: "rating_user_desc", label: translate("tvArchive.sort.ratingUserDesc") },
  { value: "rating_tmdb_desc", label: translate("tvArchive.sort.ratingTmdbDesc") },
  { value: "title_asc", label: translate("tvArchive.sort.titleAsc") },
];
