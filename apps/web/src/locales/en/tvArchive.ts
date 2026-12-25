export const enTvArchive = {
  head: {
    title: "TV · Interis",
    description:
      "Browse the Interis TV archive by genre, language, period and rating.",
  },
  heading: "TV",
  sort: {
    trending: "Trending",
    firstAirDesc: "Newest first air",
    firstAirAsc: "Oldest first air",
    logsDesc: "Most logged",
    ratingUserDesc: "Highest rated (Users)",
    ratingTmdbDesc: "Highest rated (TMDB)",
    titleAsc: "Title A-Z",
  },
  viewMode: {
    gridAria: "Grid view",
    listAria: "List view",
  },
  creatorCredit: "Created by {{creator}}",
  unknownCreator: "Unknown creator",
  creatorYear: "{{creator}} · {{year}}",
  noRating: "No rating",
  tmdbRating: "TMDB {{rating}}",
  states: {
    watched: "Watched",
    watching: "Watching",
    queued: "Queued",
  },
  errors: {
    load: "Could not load the serial archive right now.",
    empty: "No titles match these filters right now.",
    end: "End of serial archive.",
  },
} as const;

export type EnTvArchive = typeof enTvArchive;
