import {
  YEAR_REVIEW_MIN_YEAR,
  currentYearReviewYear,
  isValidYearReviewYear,
} from "@interis/core";
import type { MonthBar } from "@/features/profile/components/stats/stats-model";
import { translate } from "@/features/locale/i18n";
import type { YearReview } from "@/features/year-review/api";
import { formatNumber } from "@/lib/format-locale";
import { formatDateOnlyLabel } from "@/lib/time";

export { YEAR_REVIEW_MIN_YEAR };

const monthDate = (month: number) =>
  `2000-${String(Math.min(12, Math.max(1, month))).padStart(2, "0")}-01`;

// Locale-aware month labels ("March" / "Mart" and their first letters).
export const monthName = (month: number): string =>
  formatDateOnlyLabel(monthDate(month), { month: "long" });

export const monthInitial = (month: number): string =>
  formatDateOnlyLabel(monthDate(month), { month: "short" }).slice(0, 1);

export const yearHeading = (review: Pick<YearReview, "year" | "isPartialYear">) =>
  translate(review.isPartialYear ? "yearReview.heading.partial" : "yearReview.heading.full", {
    year: review.year,
  });

export const formatCount = (value: number) => formatNumber(value);

export const formatRating = (value: number, digits = 1) =>
  formatNumber(value, { minimumFractionDigits: digits, maximumFractionDigits: digits });

export const formatRatingMeta = (rating: number, digits = 1) =>
  translate("yearReview.rating.outOfTen", { rating: formatRating(rating, digits) });

export const plural = (count: number, one: string, many = `${one}s`) =>
  `${formatCount(count)} ${count === 1 ? one : many}`;

// "YYYY-MM-DD" as "Mar 10" / "10 Mar", read as a calendar date (no time zone shift).
export const formatDay = (day: string) =>
  formatDateOnlyLabel(day, { month: "short", day: "numeric" });

const decadeTakesFrontSuffix = (decade: number) =>
  [0, 2, 5, 7, 8].includes(Math.floor((decade % 100) / 10));

export const formatDecade = (decade: number) =>
  translate(
    decadeTakesFrontSuffix(decade)
      ? "yearReview.taste.decadeLabelFront"
      : "yearReview.taste.decadeLabelBack",
    { decade },
  );

export const formatShortDecade = (decade: number) =>
  translate(
    decadeTakesFrontSuffix(decade)
      ? "yearReview.shortDecadeFront"
      : "yearReview.shortDecadeBack",
    { decade: String(decade).slice(-2) },
  );

// The twelve months as the Stats page's MonthBars expects them.
export const toMonthBars = (review: Pick<YearReview, "year" | "months">): MonthBar[] =>
  review.months.map((row) => ({
    key: `${review.year}-${String(row.month).padStart(2, "0")}`,
    label: monthInitial(row.month),
    count: row.count,
  }));

// "+12 vs 2025" / "−3 vs 2025" / "same as 2025".
export const compareWith = (current: number, previous: number, previousYear: number) => {
  const diff = current - previous;
  if (diff === 0) return translate("yearReview.compare.same", { year: previousYear });
  return translate("yearReview.compare.diff", {
    sign: diff > 0 ? "+" : "−",
    amount: formatCount(Math.abs(diff)),
    year: previousYear,
  });
};

type GoalCounts = NonNullable<YearReview["goal"]>;

// "142 of 100 films and 3 of 5 TV shows" / localized equivalent.
export const localizedGoalProgress = (goal: GoalCounts): string => {
  const filmProgress =
    goal.targetFilms === null
      ? null
      : translate(
          goal.targetFilms === 1
            ? "yearReview.goal.progressFilmOne"
            : "yearReview.goal.progressFilmMany",
          {
            watched: formatCount(goal.filmsWatched),
            target: formatCount(goal.targetFilms),
          },
        );
  const seriesProgress =
    goal.targetSeries === null
      ? null
      : translate(
          goal.targetSeries === 1
            ? "yearReview.goal.progressSeriesOne"
            : "yearReview.goal.progressSeriesMany",
          {
            watched: formatCount(goal.seriesWatched),
            target: formatCount(goal.targetSeries),
          },
        );
  if (filmProgress && seriesProgress) {
    return translate("yearReview.goal.progressJoin", {
      first: filmProgress,
      second: seriesProgress,
    });
  }
  return filmProgress ?? seriesProgress ?? "";
};

// The heatmap draws up to "today": the real day for the current year, Dec 31 for a past one.
export const heatmapEnd = (review: Pick<YearReview, "year" | "isPartialYear">, now: Date) =>
  review.isPartialYear ? now : new Date(review.year, 11, 31);

// Years for the selector: those with logs, the current year and the one on screen, newest first.
export const selectableYears = (review: Pick<YearReview, "year" | "availableYears">, now: Date) =>
  [...new Set([currentYearReviewYear(now), review.year, ...review.availableYears])]
    .filter((year) => isValidYearReviewYear(year, now))
    .sort((a, b) => b - a);

// Recap season: Dec 1 to Jan 15 (the viewer's local dates). January still celebrates last year.
export const isRecapSeason = (now: Date) =>
  now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() <= 15);

// The year the entry points link to: last year until Jan 15, this year after that.
export const recapYearFor = (now: Date) =>
  now.getMonth() === 0 && now.getDate() <= 15 ? now.getFullYear() - 1 : now.getFullYear();

export const recapPath = (username: string, year: number) =>
  `/recap/${encodeURIComponent(username)}/${year}`;
