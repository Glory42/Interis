import {
  INTERIS_WRAP_MIN_YEAR,
  currentInterisWrapYear,
  isValidInterisWrapYear,
} from "@interis/core";
import type { MonthBar } from "@/features/profile/components/stats/stats-model";
import { translate } from "@/features/locale/i18n";
import type { InterisWrap } from "@/features/interis-wrap/api";
import { formatDecadeLabel } from "@/lib/decade-label";
import { formatNumber, formatOneDecimal } from "@/lib/format-locale";
import { goalProgressParts } from "@/lib/goal-progress";
import { formatDateOnlyLabel } from "@/lib/time";

export { INTERIS_WRAP_MIN_YEAR };

const monthDate = (month: number) =>
  `2000-${String(Math.min(12, Math.max(1, month))).padStart(2, "0")}-01`;

// Locale-aware month labels ("March" / "Mart" and their first letters).
export const monthName = (month: number): string =>
  formatDateOnlyLabel(monthDate(month), { month: "long" });

export const monthInitial = (month: number): string =>
  formatDateOnlyLabel(monthDate(month), { month: "short" }).slice(0, 1);

export const yearHeading = (review: Pick<InterisWrap, "year" | "isPartialYear">) =>
  translate(review.isPartialYear ? "interisWrap.heading.partial" : "interisWrap.heading.full", {
    year: review.year,
  });

export const formatCount = (value: number) => formatNumber(value);

export const formatRating = (value: number, digits = 1) =>
  digits === 1
    ? formatOneDecimal(value)
    : formatNumber(value, { minimumFractionDigits: digits, maximumFractionDigits: digits });

export const formatRatingMeta = (rating: number, digits = 1) =>
  translate("interisWrap.rating.outOfTen", { rating: formatRating(rating, digits) });

// "YYYY-MM-DD" as "Mar 10" / "10 Mar", read as a calendar date (no time zone shift).
export const formatDay = (day: string) =>
  formatDateOnlyLabel(day, { month: "short", day: "numeric" });

export const formatDecade = (decade: number) => formatDecadeLabel(decade);

export const formatShortDecade = (decade: number) =>
  formatDecadeLabel(decade, { short: true });

// The twelve months as the Stats page's MonthBars expects them.
export const toMonthBars = (review: Pick<InterisWrap, "year" | "months">): MonthBar[] =>
  review.months.map((row) => ({
    key: `${review.year}-${String(row.month).padStart(2, "0")}`,
    label: monthInitial(row.month),
    count: row.count,
  }));

// "+12 vs 2025" / "−3 vs 2025" / "same as 2025".
export const compareWith = (current: number, previous: number, previousYear: number) => {
  const diff = current - previous;
  if (diff === 0) return translate("interisWrap.compare.same", { year: previousYear });
  return translate("interisWrap.compare.diff", {
    sign: diff > 0 ? "+" : "−",
    amount: formatCount(Math.abs(diff)),
    year: previousYear,
  });
};

type GoalCounts = NonNullable<InterisWrap["goal"]>;

// "142 of 100 films and 3 of 5 TV shows" / localized equivalent.
export const localizedGoalProgress = (goal: GoalCounts): string => {
  const parts = goalProgressParts(goal).map((part) => {
    const key =
      part.kind === "film"
        ? part.target === 1
          ? "interisWrap.goal.progressFilmOne"
          : "interisWrap.goal.progressFilmMany"
        : part.target === 1
          ? "interisWrap.goal.progressSeriesOne"
          : "interisWrap.goal.progressSeriesMany";
    return translate(key, {
      watched: formatCount(part.watched),
      target: formatCount(part.target),
    });
  });
  const [first, second] = parts;
  if (first && second) {
    return translate("interisWrap.goal.progressJoin", { first, second });
  }
  return first ?? "";
};

// The heatmap draws up to "today": the real day for the current year, Dec 31 for a past one.
export const heatmapEnd = (review: Pick<InterisWrap, "year" | "isPartialYear">, now: Date) =>
  review.isPartialYear ? now : new Date(review.year, 11, 31);

// Years for the selector: those with logs, the current year and the one on screen, newest first.
export const selectableYears = (review: Pick<InterisWrap, "year" | "availableYears">, now: Date) =>
  [...new Set([currentInterisWrapYear(now), review.year, ...review.availableYears])]
    .filter((year) => isValidInterisWrapYear(year, now))
    .sort((a, b) => b - a);

// Recap season: Dec 1 to Jan 15 (the viewer's local dates). January still celebrates last year.
export const isRecapSeason = (now: Date) =>
  now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() <= 15);

// The year the entry points link to: last year until Jan 15, this year after that.
export const recapYearFor = (now: Date) =>
  now.getMonth() === 0 && now.getDate() <= 15 ? now.getFullYear() - 1 : now.getFullYear();

export const recapPath = (username: string, year: number) =>
  `/recap/${encodeURIComponent(username)}/${year}`;
