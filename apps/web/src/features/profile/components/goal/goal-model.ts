import type { WatchGoal, WatchGoalPace } from "@/features/profile/goal-api";
import { translate } from "@/features/locale/i18n";
import { formatNumber } from "@/lib/format-locale";
import { goalProgressParts } from "@/lib/goal-progress";

export type GoalState = "none" | "upcoming" | "in-progress" | "behind" | "reached" | "missed";

// The widget's headline state: the Film pace leads, a missed Series target holds back "reached".
export const goalStateOf = (goal: WatchGoal): GoalState => {
  if (!goal.goal) return "none";
  if (goal.reached) return "reached";
  const statuses = [goal.films.pace?.status, goal.series.pace?.status];
  if (statuses.includes("missed")) return "missed";
  if (statuses.includes("behind")) return "behind";
  if (statuses.every((status) => status === "upcoming" || status === undefined)) return "upcoming";
  return "in-progress";
};

export const paceLabel = (pace: WatchGoalPace): string => {
  const by = formatNumber(Math.abs(pace.diff));
  switch (pace.status) {
    case "reached":
      return Math.abs(pace.diff) > 0
        ? translate("stats.goal.pace.reachedOver", { formatted: by })
        : translate("stats.goal.pace.reached");
    case "ahead":
      return translate("stats.goal.pace.ahead", { formatted: by });
    case "on-pace":
      return translate("stats.goal.pace.onPace");
    case "behind":
      return translate("stats.goal.pace.behind", { formatted: by });
    case "missed":
      return translate("stats.goal.pace.missed", { formatted: by });
    case "upcoming":
      return translate("stats.goal.pace.upcoming");
  }
};

export const filmCountLabel = (count: number): string =>
  translate(count === 1 ? "stats.goal.filmOne" : "stats.goal.filmMany", {
    formatted: formatNumber(count),
  });

export const tvCountLabel = (count: number): string =>
  translate(count === 1 ? "stats.goal.tvShowOne" : "stats.goal.tvShowMany", {
    formatted: formatNumber(count),
  });

type GoalCounts = { targetFilms: number | null; targetSeries: number | null; filmsWatched: number; seriesWatched: number };

// "11 of 10 films and 3 of 5 TV shows", naming only the targets that were set.
export const goalProgressLabel = (goal: GoalCounts): string =>
  goalProgressParts(goal)
    .map((part) => {
      const target = part.kind === "film" ? filmCountLabel(part.target) : tvCountLabel(part.target);
      return translate("stats.goal.progressPart", {
        watched: formatNumber(part.watched),
        target,
      });
    })
    .join(translate("stats.goal.join"));

// The pace marker only means something while the year is running.
export const showsPaceMarker = (pace: WatchGoalPace | null): pace is WatchGoalPace =>
  pace !== null && (pace.status === "ahead" || pace.status === "on-pace" || pace.status === "behind");
