export type GoalProgressCounts = {
  targetFilms: number | null;
  targetSeries: number | null;
  filmsWatched: number;
  seriesWatched: number;
};

export type GoalProgressPart =
  | { kind: "film"; watched: number; target: number }
  | { kind: "series"; watched: number; target: number };

// One part per target that was set, Film then TV.
export const goalProgressParts = (goal: GoalProgressCounts): GoalProgressPart[] => {
  const parts: GoalProgressPart[] = [];
  if (goal.targetFilms !== null) {
    parts.push({ kind: "film", watched: goal.filmsWatched, target: goal.targetFilms });
  }
  if (goal.targetSeries !== null) {
    parts.push({ kind: "series", watched: goal.seriesWatched, target: goal.targetSeries });
  }
  return parts;
};
