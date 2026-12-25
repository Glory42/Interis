export const enFilms = {
  head: {
    title: "Films · Interis",
    description:
      "Browse the Interis film archive by genre, language, period and rating.",
  },
  archive: {
    heading: "Films",
    error: "Could not load the movie archive right now.",
    empty: "No titles match these filters right now.",
    end: "End of movie archive.",
    directedBy: "Directed by {{name}}",
    unknownDirector: "Unknown director",
    unknownYear: "Unknown",
    state: {
      watched: "Watched",
      queued: "Queued",
    },
    sort: {
      trending: "Trending",
      releaseDesc: "Newest release",
      releaseAsc: "Oldest release",
      logsDesc: "Most logged",
      ratingUserDesc: "Highest rated (Users)",
      ratingTmdbDesc: "Highest rated (TMDB)",
      titleAsc: "Title A-Z",
    },
  },
  card: {
    overviewFallback: "No synopsis available for this movie yet.",
    openDetails: "Open details",
  },
  detail: {
    budgetBoxOffice: "Budget / Box office",
    directedBy: "Directed by",
    overviewFallback: "No synopsis is available for this title.",
    similarHeading: "Similar Movies",
    reviewsEmpty: "No reviews yet for this movie.",
    runtime: {
      minutes: "{{minutes}} min",
      hours: "{{hours}}h",
      hoursMinutes: "{{hours}}h {{minutes}} min",
    },
  },
  logs: {
    heading: "Community logs",
    loading: "Loading logs",
    error: "Could not load movie logs.",
    empty: "No one has logged this movie yet.",
    loggedOn: "Logged on {{date}}",
    rewatch: "Rewatch",
    unknownDate: "Unknown",
  },
} as const;

export type EnFilms = typeof enFilms;
