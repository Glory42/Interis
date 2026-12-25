import type { DetailedStats } from "@/features/profile/stats-api";
import { translate } from "@/features/locale/i18n";
import { formatNumber } from "@/lib/format-locale";
import { formatDateOnlyLabel } from "@/lib/time";

export type HeatLevel = 0 | 1 | 2 | 3 | 4;
// null is a slot outside the year; `future` marks a day of the year still to come.
export type HeatDay = { key: string; label: string; count: number; level: HeatLevel; future?: true } | null;
export type HeatWeek = { key: string; month: string | null; days: HeatDay[] };

export const heatLevelFor = (count: number): HeatLevel => (count >= 4 ? 4 : (count as HeatLevel));

const dayKey = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const logCountLabel = (count: number): string =>
  translate(count === 1 ? "stats.logs.one" : "stats.logs.many", {
    formatted: formatNumber(count),
  });

const dayLabel = (date: Date, count: number): string => {
  const key = dayKey(date);
  return translate("stats.heatmap.dayLabel", {
    logs: logCountLabel(count),
    weekday: formatDateOnlyLabel(key, { weekday: "short" }),
    month: formatDateOnlyLabel(key, { month: "short" }),
    day: formatNumber(date.getDate()),
  });
};

const monthLabel = (date: Date): string =>
  formatDateOnlyLabel(dayKey(date), { month: "short" });

// Monday-first week columns covering the whole year, so the grid keeps its shape; a month is named on its first column.
export const toDayHeatmap = (rows: DetailedStats["logsPerDay"], now: Date): HeatWeek[] => {
  const counts = new Map(rows.map((row) => [row.day, row.count]));
  const year = now.getFullYear();
  const today = new Date(year, now.getMonth(), now.getDate());
  const lastDay = new Date(year, 11, 31);
  const firstMonday = new Date(year, 0, 1 - ((new Date(year, 0, 1).getDay() + 6) % 7));

  const weeks: HeatWeek[] = [];
  let previousMonth = -1;
  for (let start = firstMonday; start <= lastDay; start = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7)) {
    const dates = Array.from({ length: 7 }, (_, index) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + index));
    const days = dates.map((date): HeatDay => {
      if (date.getFullYear() !== year) return null;
      if (date > today) return { key: dayKey(date), label: "", count: 0, level: 0, future: true };
      const count = counts.get(dayKey(date)) ?? 0;
      return { key: dayKey(date), label: dayLabel(date, count), count, level: heatLevelFor(count) };
    });
    const monthDate = dates.find((date) => date.getFullYear() === year);
    if (!monthDate) continue;

    const month = monthDate.getMonth();
    weeks.push({ key: dayKey(start), month: month !== previousMonth ? monthLabel(monthDate) : null, days });
    previousMonth = month;
  }
  return weeks;
};
