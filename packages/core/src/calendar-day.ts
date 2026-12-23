// Calendar-day rules shared by the API (feed grouping, Up Next, watch goals)
// and the web (date labels, date inputs). Dates are "YYYY-MM-DD" strings and
// compare as strings; a viewer's local day comes from their canonical IANA zone.

const DAY_MS = 86_400_000;

// One formatter per canonical IANA zone, so the map stays bounded by real zones.
const dayFormatters = new Map<string, Intl.DateTimeFormat>();

const createDayFormatter = (timeZone: string): Intl.DateTimeFormat =>
  new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" });

const dayFormatterFor = (timeZone: string): Intl.DateTimeFormat => {
  let formatter = dayFormatters.get(timeZone);
  if (!formatter) {
    formatter = createDayFormatter(timeZone);
    dayFormatters.set(timeZone, formatter);
  }
  return formatter;
};

// The viewer's IANA time zone in canonical form; anything missing or invalid is UTC.
export const resolveTimeZone = (raw: unknown): string => {
  if (typeof raw !== "string" || raw.length === 0 || raw.length > 64) return "UTC";
  try {
    const formatter = createDayFormatter(raw);
    const canonical = formatter.resolvedOptions().timeZone;
    if (!dayFormatters.has(canonical)) dayFormatters.set(canonical, formatter);
    return canonical;
  } catch {
    return "UTC";
  }
};

// "2026-11-02": the calendar day `date` falls on in `timeZone`.
export const toDayKey = (date: Date, timeZone: string): string => {
  const parts = dayFormatterFor(timeZone).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((entry) => entry.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
};

// Whole calendar days from `from` to `to` (positive when `to` is later).
export const dayDiff = (from: string, to: string): number =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);

export const addDays = (day: string, days: number): string => {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

export const hasAired = (airDate: string | null, today: string): boolean =>
  airDate !== null && airDate !== "" && airDate <= today;

export const compareCalendarDays = (left: string, right: string): number =>
  left < right ? -1 : left > right ? 1 : 0;

const mondayOf = (date: Date) => {
  const dayFromMonday = (date.getDay() + 6) % 7;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() - dayFromMonday);
};

// ISO week number: the week belongs to the year its Thursday falls in.
export const toIsoWeek = (date: Date): number => {
  const monday = mondayOf(date);
  const thursday = Date.UTC(monday.getFullYear(), monday.getMonth(), monday.getDate() + 3);
  const yearStart = Date.UTC(new Date(thursday).getUTCFullYear(), 0, 1);
  return Math.ceil(((thursday - yearStart) / DAY_MS + 1) / 7);
};
