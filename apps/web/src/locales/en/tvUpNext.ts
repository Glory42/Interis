export const enTvUpNext = {
  head: {
    title: "Up next · Interis",
    description: "Continue the shows you watch and see what airs soon.",
  },
  episodeKicker: {
    runtime: "{{runtime}}M",
  },
  newBadge: "{{formattedCount}} new",
  progress: "{{watched}}/{{total}} ep",
  watchlist: "Watchlist",
  upNextTitle: "Up next",
  buttonAria: {
    withCountOne: "Up next: {{formattedCount}} show waiting",
    withCountMany: "Up next: {{formattedCount}} shows waiting",
  },
  browseTv: "Browse TV",
  loadError: "Couldn't load what's up next",
  emptyTitle: "Nothing up next",
  emptyDescription:
    "Mark an episode watched on any show and its next one lands here.",
  newSinceLastWatched: "New since you last watched",
  continueWatching: "Continue watching",
  airingSoonTitle: "Airing soon",
  next14Days: "· next 14 days",
  airingSoonEmptyTitle: "Nothing airing soon",
  airingSoonEmptyDescription:
    "No new episodes from the shows you watch or watchlisted in the next two weeks.",
  showCountOne: "{{formattedCount}} show",
  showCountMany: "{{formattedCount}} shows",
  episodeCountOne: "{{formattedCount}} episode",
  episodeCountMany: "{{formattedCount}} episodes",
  summaryInProgressOne: "{{formattedCount}} show in progress",
  summaryInProgressMany: "{{formattedCount}} shows in progress",
  summaryAiringOne: "{{formattedCount}} episode in the next 14 days",
  summaryAiringMany: "{{formattedCount}} episodes in the next 14 days",
  seeAll: "See all →",
} as const;

export type EnTvUpNext = typeof enTvUpNext;
