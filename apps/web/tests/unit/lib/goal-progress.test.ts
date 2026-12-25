import { describe, expect, it } from "vitest";
import { goalProgressParts } from "@/lib/goal-progress";

describe("goalProgressParts", () => {
  it("includes only the targets that were set, Film before TV", () => {
    expect(
      goalProgressParts({ targetFilms: 10, targetSeries: 2, filmsWatched: 4, seriesWatched: 1 }),
    ).toEqual([
      { kind: "film", watched: 4, target: 10 },
      { kind: "series", watched: 1, target: 2 },
    ]);
    expect(
      goalProgressParts({ targetFilms: null, targetSeries: 5, filmsWatched: 4, seriesWatched: 3 }),
    ).toEqual([{ kind: "series", watched: 3, target: 5 }]);
    expect(
      goalProgressParts({ targetFilms: null, targetSeries: null, filmsWatched: 4, seriesWatched: 3 }),
    ).toEqual([]);
  });
});
