import { toIsoWeek } from "@interis/core";

export const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

const mondayOf = (date: Date) => {
  const dayFromMonday = (date.getDay() + 6) % 7;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - dayFromMonday);
};

// "WK 45 · NOV 2–8": the ISO week holding `date`, Monday to Sunday.
export const toWeekLabel = (date: Date): string => {
  const monday = mondayOf(date);
  const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
  const week = toIsoWeek(date);

  const range =
    monday.getMonth() === sunday.getMonth()
      ? `${MONTHS[monday.getMonth()]} ${monday.getDate()}–${sunday.getDate()}`
      : `${MONTHS[monday.getMonth()]} ${monday.getDate()} – ${MONTHS[sunday.getMonth()]} ${sunday.getDate()}`;

  return `WK ${week} · ${range}`;
};
