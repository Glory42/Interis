import { toIsoWeek } from "@interis/core";
import { translate } from "@/features/locale/i18n";
import { toIntlLocale } from "@/lib/format-locale";

export const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

const mondayOf = (date: Date) => {
  const dayFromMonday = (date.getDay() + 6) % 7;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - dayFromMonday);
};

const monthLabel = (date: Date): string => {
  const tag = toIntlLocale();
  return new Intl.DateTimeFormat(tag, { month: "short" })
    .format(date)
    .toLocaleUpperCase(tag);
};

// "WK 45 · NOV 2–8": the ISO week holding `date`, Monday to Sunday.
export const toWeekLabel = (date: Date): string => {
  const monday = mondayOf(date);
  const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
  const week = toIsoWeek(date);

  const range =
    monday.getMonth() === sunday.getMonth()
      ? `${monthLabel(monday)} ${monday.getDate()}–${sunday.getDate()}`
      : `${monthLabel(monday)} ${monday.getDate()} – ${monthLabel(sunday)} ${sunday.getDate()}`;

  return translate("common.week.label", { week, range });
};
