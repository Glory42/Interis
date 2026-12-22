// Pure Interaction state rules shared by the API write path and the web
// optimistic cache: implicit watched, watchlist auto-clear, Series status and
// episode watched updates.

export type InteractionStateInput = {
  liked?: boolean;
  watchlisted?: boolean;
  rating?: number | null;
  watched?: boolean;
  watchStatus?: string | null;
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

export type InteractionKind = "film" | "tv";

export type InteractionState = {
  liked: boolean;
  watchlisted: boolean;
  rating: number | null;
  watched: boolean;
  watchStatus?: string | null;
};

// A Series has no watched column: it's watched once its watch status is
// completed (#65). The one place that rule lives.
export function isSeriesWatched(watchStatus: string | null | undefined): boolean {
  return watchStatus === "completed";
}

// Liking or rating a single watchable item - a movie or an episode - is an
// implicit "I've watched this" signal (#66).
export function deriveImplicitWatched(
  input: Pick<InteractionStateInput, "liked" | "rating">,
): boolean {
  return input.liked === true || (input.rating !== undefined && input.rating !== null);
}

// Liking, rating, or marking watched implies the media is no longer "to
// watch" - auto-clear watchlisted alongside it, unless the caller sent an
// explicit watchlisted value in the same request (that always wins).
export function shouldAutoClearWatchlist(input: InteractionStateInput): boolean {
  return (
    input.watchlisted === undefined &&
    (input.liked === true ||
      input.watched === true ||
      deriveImplicitWatched(input))
  );
}

// Maps one write onto the row's insert values and update set. Insert-vs-conflict
// asymmetry is intentional, carried over from the pre-unification implementation:
// a brand-new row prefers the explicit `watched` flag over the implicit-watch
// signal, but an update to an existing row lets the implicit signal win.
export function resolveInteractionUpdate(
  input: InteractionStateInput,
): ResolvedInteractionUpdate {
  const isImplicitlyWatched = deriveImplicitWatched(input);

  const insertValues: InteractionStateRow = {
    liked: input.liked ?? false,
    watchlisted: input.watchlisted ?? false,
    rating: input.rating ?? null,
    isWatched: input.watched ?? isImplicitlyWatched,
  };

  const updateSet: Partial<InteractionStateRow> = {};

  if (input.liked !== undefined) {
    updateSet.liked = input.liked;
  }
  if (input.watchlisted !== undefined) {
    updateSet.watchlisted = input.watchlisted;
  }
  if (shouldAutoClearWatchlist(input)) {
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

// The next state the API will save for a Film or Series write, used to patch
// the optimistic cache before the request answers.
export function resolveInteractionState<T extends InteractionState>(
  kind: InteractionKind,
  previous: T,
  input: InteractionStateInput,
): T {
  const { updateSet } = resolveInteractionUpdate(input);
  const next = Object.assign({}, previous, {
    liked: updateSet.liked ?? previous.liked,
    watchlisted: updateSet.watchlisted ?? previous.watchlisted,
    rating: updateSet.rating !== undefined ? updateSet.rating : previous.rating,
  });

  if (kind === "film") {
    return Object.assign({}, next, {
      watched: updateSet.isWatched ?? previous.watched,
    });
  }

  // A Series' watched is its watch status; liking or rating it says nothing
  // about episodes (#66).
  if (input.watched !== undefined) {
    const watchStatus = input.watched ? "completed" : null;
    return Object.assign({}, next, {
      watched: isSeriesWatched(watchStatus),
      watchStatus,
    });
  }
  if (input.watchStatus !== undefined) {
    return Object.assign({}, next, {
      watched: isSeriesWatched(input.watchStatus),
      watchStatus: input.watchStatus,
    });
  }
  return next;
}

export type EpisodeWatchState = {
  watched: boolean;
  watchedImplicitly: boolean;
  liked: boolean;
  rating: number | null;
};

// What an episode write does to its watched state. An explicit `watched`
// always wins. Otherwise liking / rating an unwatched episode marks it
// watched implicitly, and once neither a like nor a rating is left, an
// implicit watch is taken back. Returns undefined when watched is untouched.
export function resolveEpisodeWatchedUpdate(
  previous: EpisodeWatchState | null,
  input: { watched?: boolean; liked?: boolean; rating?: number | null },
): { watched: boolean; watchedImplicitly: boolean } | undefined {
  if (input.watched !== undefined) {
    return { watched: input.watched, watchedImplicitly: false };
  }

  if (!previous?.watched) {
    return deriveImplicitWatched(input)
      ? { watched: true, watchedImplicitly: true }
      : undefined;
  }

  const nextLiked = input.liked ?? previous.liked;
  const nextRating = input.rating !== undefined ? input.rating : previous.rating;
  if (previous.watchedImplicitly && !nextLiked && nextRating === null) {
    return { watched: false, watchedImplicitly: false };
  }

  return undefined;
}
