import { translate } from "@/features/locale/i18n";
import { formatNumber } from "@/lib/format-locale";

export type DiaryMilestone = {
  id: "double-feature" | "one-week-run" | "century-screening";
  label: string;
  detail: string;
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 86_400_000;

const toUtcDay = (value: string): number | null => {
  if (!DATE_PATTERN.test(value)) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);
  const time = Date.UTC(year ?? 0, (month ?? 1) - 1, day ?? 1);
  return Number.isNaN(time) ? null : Math.floor(time / DAY_MS);
};

// Diary milestones: a double feature, a seven-day run and the hundredth log.
export const toDiaryMilestones = (
  watchedDates: readonly string[],
  totalLogs: number = watchedDates.length,
): DiaryMilestone[] => {
  const countsByDate = new Map<string, number>();
  for (const date of watchedDates) {
    if (DATE_PATTERN.test(date)) {
      countsByDate.set(date, (countsByDate.get(date) ?? 0) + 1);
    }
  }

  const hasDoubleFeature = [...countsByDate.values()].some((count) => count >= 2);

  const days = [...countsByDate.keys()]
    .map(toUtcDay)
    .filter((day): day is number => day !== null)
    .sort((left, right) => left - right);

  let longestStreak = 0;
  let currentStreak = 0;
  let previousDay: number | null = null;
  for (const day of days) {
    currentStreak = previousDay !== null && day === previousDay + 1 ? currentStreak + 1 : 1;
    longestStreak = Math.max(longestStreak, currentStreak);
    previousDay = day;
  }

  const milestones: DiaryMilestone[] = [];
  if (hasDoubleFeature) {
    milestones.push({
      id: "double-feature",
      label: translate("profile.diary.milestones.doubleFeature.label"),
      detail: translate("profile.diary.milestones.doubleFeature.detail"),
    });
  }
  if (longestStreak >= 7) {
    milestones.push({
      id: "one-week-run",
      label: translate("profile.diary.milestones.oneWeekRun.label"),
      detail: translate("profile.diary.milestones.oneWeekRun.detail", {
        formatted: formatNumber(longestStreak),
      }),
    });
  }
  if (totalLogs >= 100) {
    milestones.push({
      id: "century-screening",
      label: translate("profile.diary.milestones.centuryScreening.label"),
      detail: translate("profile.diary.milestones.centuryScreening.detail"),
    });
  }

  return milestones;
};
