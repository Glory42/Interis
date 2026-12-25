import { translate } from "@/features/locale/i18n";
import { toLanguageLabel } from "@/features/media/labels";

export const ARCHIVE_PAGE_SIZE = 30;

type PeriodValue = "all_time" | "this_year" | "last_10_years" | "this_week" | "today";

// Labels are getters so every read resolves against the active locale
// instead of freezing the labels of whichever locale loaded first.
export const periodOptions: ReadonlyArray<{ readonly value: PeriodValue; readonly label: string }> = [
  {
    value: "all_time",
    get label() {
      return translate("mediaArchive.filters.periods.allTime");
    },
  },
  {
    value: "this_year",
    get label() {
      return translate("mediaArchive.filters.periods.thisYear");
    },
  },
  {
    value: "last_10_years",
    get label() {
      return translate("mediaArchive.filters.periods.last10Years");
    },
  },
  {
    value: "this_week",
    get label() {
      return translate("mediaArchive.filters.periods.thisWeek");
    },
  },
  {
    value: "today",
    get label() {
      return translate("mediaArchive.filters.periods.today");
    },
  },
];

const LANGUAGE_CODES = [
  "en",
  "es",
  "fr",
  "de",
  "it",
  "pt",
  "ja",
  "ko",
  "zh",
  "hi",
  "tr",
  "ru",
  "ar",
  "sv",
  "da",
  "no",
  "fi",
  "nl",
] as const;

export const languageOptions: ReadonlyArray<{ readonly value: string; readonly label: string }> = [
  {
    value: "all",
    get label() {
      return translate("mediaArchive.filters.allLanguages");
    },
  },
  ...LANGUAGE_CODES.map((value) => ({
    value,
    get label() {
      return toLanguageLabel(value) ?? value;
    },
  })),
];
