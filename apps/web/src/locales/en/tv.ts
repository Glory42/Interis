export const enTv = {
  kindLabel: "TV",
  yearUnknown: "Year unknown",
  media: {
    posterAlt: "{{title}} poster",
    seasonFallback: "Season {{number}}",
    episodeFallback: "Episode {{number}}",
    episodeOf: "Episode {{number}} of {{total}}",
    episodesWatchedAria: "{{watched}} of {{total}} episodes watched",
  },
  actions: {
    like: "Like",
    review: "Review",
    watched: "Watched",
    markWatched: "Mark watched",
    marking: "Marking…",
    markWatchedAria: "Mark {{title}} {{code}} watched",
    deleteReview: "Delete review",
  },
  toasts: {
    seriesError: "Couldn't update this series",
    seasonError: "Couldn't update this season",
    episodeError: "Couldn't update this episode",
    markThroughError: "Couldn't mark those episodes watched",
  },
  validation: {
    atLeastOneInteraction: "At least one interaction field is required",
  },
} as const;

export type EnTv = typeof enTv;
