import { translate, type TranslationKey } from "@/features/locale/i18n";
import type { PersonDetailResponse } from "@/features/people/api";
import { formatDateOnlyLabel } from "@/lib/time";

const parse = (value: string | null) => {
  if (!value) return null;
  const [year, month, day] = value.split("-").map(Number);
  return year && month && day ? new Date(year, month - 1, day) : null;
};

// "Jun 12 1964" from a date-only TMDB value; null when missing or malformed.
export const toLifeDate = (value: string | null): string | null => {
  if (!value || !parse(value)) return null;
  return formatDateOnlyLabel(value, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).replace(/,/g, "");
};

// Age today, or at death; null without a birthday.
export const toAge = (birthday: string | null, deathday: string | null, now: Date): number | null => {
  const born = parse(birthday);
  if (!born) return null;
  const until = parse(deathday) ?? now;
  const hadBirthday =
    until.getMonth() > born.getMonth() || (until.getMonth() === born.getMonth() && until.getDate() >= born.getDate());
  return until.getFullYear() - born.getFullYear() - (hadBirthday ? 0 : 1);
};

// What to call each job in the stat line ("25 directed").
const STAT_VERB_KEYS: Record<string, TranslationKey> = {
  Director: "people.hero.stats.verbs.directed",
  Screenplay: "people.hero.stats.verbs.screenplays",
  Writer: "people.hero.stats.verbs.written",
  Producer: "people.hero.stats.verbs.produced",
  "Director of Photography": "people.hero.stats.verbs.shot",
  Editor: "people.hero.stats.verbs.edited",
};

export type PersonStat = { value: number; label: string };

// TMDB lists "Thanks" as a crew job; it isn't work the person did, so it never leads.
export const toWorkedJobs = (detail: PersonDetailResponse) =>
  detail.credits.jobCounts.filter((row) => row.job !== "Thanks");

// The top jobs for a director; films and TV roles for an actor.
export const toPersonStats = (detail: PersonDetailResponse, role: "actor" | "director"): PersonStat[] => {
  if (role === "actor") {
    return [
      { value: detail.credits.counts.movies.cast, label: translate("people.hero.stats.films") },
      { value: detail.credits.counts.tv.cast, label: translate("people.hero.stats.tv") },
    ].filter((stat) => stat.value > 0);
  }
  return toWorkedJobs(detail)
    .slice(0, 3)
    .map((row) => {
      const key = STAT_VERB_KEYS[row.job];
      return { value: row.count, label: key ? translate(key) : row.job.toLowerCase() };
    });
};
