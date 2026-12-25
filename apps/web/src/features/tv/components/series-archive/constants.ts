import type { SeriesArchiveSort } from "@/features/tv/api";
import {
  ARCHIVE_PAGE_SIZE,
  languageOptions as rawLanguageOptions,
  periodOptions as rawPeriodOptions,
} from "@/features/media/constants";
import { SERIES_MODULE_STYLES } from "@/features/media/styles";
import { translate } from "@/features/locale/i18n";
import type { TranslationKey } from "@/features/locale/i18n";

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

const PERIOD_KEYS: Record<string, TranslationKey> = {
  all_time: "tvArchive.period.allTime",
  this_year: "tvArchive.period.thisYear",
  last_10_years: "tvArchive.period.last10Years",
  this_week: "tvArchive.period.thisWeek",
  today: "tvArchive.period.today",
};

export const getPeriodOptions = () =>
  rawPeriodOptions.map((option) => ({
    value: option.value,
    label: translate(PERIOD_KEYS[option.value]),
  }));

const LANGUAGE_KEYS: Record<string, TranslationKey> = {
  all: "tvArchive.language.all",
  en: "tvArchive.language.english",
  es: "tvArchive.language.spanish",
  fr: "tvArchive.language.french",
  de: "tvArchive.language.german",
  it: "tvArchive.language.italian",
  pt: "tvArchive.language.portuguese",
  ja: "tvArchive.language.japanese",
  ko: "tvArchive.language.korean",
  zh: "tvArchive.language.chinese",
  hi: "tvArchive.language.hindi",
  tr: "tvArchive.language.turkish",
  ru: "tvArchive.language.russian",
  ar: "tvArchive.language.arabic",
  sv: "tvArchive.language.swedish",
  da: "tvArchive.language.danish",
  no: "tvArchive.language.norwegian",
  fi: "tvArchive.language.finnish",
  nl: "tvArchive.language.dutch",
};

export const getLanguageOptions = () =>
  rawLanguageOptions.map((option) => ({
    value: option.value,
    label: translate(LANGUAGE_KEYS[option.value]),
  }));
