export type InteractionStateInput = {
  liked?: boolean;
  watchlisted?: boolean;
  rating?: number | null;
  watched?: boolean;
};

export type InteractionStateRow = {
  liked: boolean;
  watchlisted: boolean;
  rating: number | null;
  isWatched: boolean;
};

export type ResolvedInteractionUpdate = {
  insertValues: InteractionStateRow;
  updateSet: Partial<InteractionStateRow>;
};

// A Series has no watched column: it's watched once its watch status is
// completed (#65). The one place that rule lives.
export function isSeriesWatched(watchStatus: string | null | undefined): boolean {
  return watchStatus === "completed";
}

// Liking or rating a single watchable item - a movie or an episode - is an
// implicit "I've watched this" signal. `resolveInteractionUpdate` applies it
// to the movie row; the episode path applies it (reversibly) through
// resolveEpisodeWatchedUpdate. Seasons and series don't use it: liking one
// says nothing about which episodes were seen (#66).
export function deriveImplicitWatched(
  input: Pick<InteractionStateInput, "liked" | "rating">,
): boolean {
  return input.liked === true || (input.rating !== undefined && input.rating !== null);
}

// Liking, rating, or marking watched implies the media is no longer "to
// watch" - auto-clear watchlisted alongside it, unless the caller sent an
// explicit watchlisted value in the same request (that always wins). Shared
// by every write to interaction state - setWatchlisted/setRating/markWatched
// are all sugar over this same resolution, so the rule can't drift between
// the "one field at a time" callers and the "several fields at once" PUT
// endpoint.
//
// Insert-vs-conflict asymmetry is intentional, carried over from the
// pre-unification implementation: a brand-new row prefers the explicit
// `watched` flag over the implicit-watch signal, but an update to an
// existing row lets the implicit-watch signal win over an explicit
// `watched` value.
export function resolveInteractionUpdate(input: InteractionStateInput): ResolvedInteractionUpdate {
  const isImplicitlyWatched = deriveImplicitWatched(input);

  const shouldAutoClearWatchlist =
    input.watchlisted === undefined &&
    (input.liked === true || input.watched === true || isImplicitlyWatched);

  const insertValues: InteractionStateRow = {
    liked: input.liked ?? false,
    watchlisted: input.watchlisted ?? false,
    rating: input.rating ?? null,
    isWatched: input.watched ?? isImplicitlyWatched ?? false,
  };

  const updateSet: Partial<InteractionStateRow> = {};

  if (input.liked !== undefined) {
    updateSet.liked = input.liked;
  }
  if (input.watchlisted !== undefined) {
    updateSet.watchlisted = input.watchlisted;
  }
  if (shouldAutoClearWatchlist) {
    updateSet.watchlisted = false;
  }
  if (input.rating !== undefined) {
    updateSet.rating = input.rating ?? null;
  }
  if (input.watched !== undefined) {
    updateSet.isWatched = input.watched;
  }
  if (isImplicitlyWatched) {
    updateSet.isWatched = true;
  }

  return { insertValues, updateSet };
}
