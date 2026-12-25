export const enMediaDetail = {
  actionCard: {
    trackFilm: "Track this film",
    trackShow: "Track this show",
    signInPrompt: "Sign in to log, rate and review it.",
    signIn: "Sign in",
    viewDiary: "view diary",
    activityAria: "Your activity",
    yourRating: "Your rating",
    ratingHint: "Drag or tap · saves on release",
    ratingHintClear: "Drag or tap · saves on release · tap {{score}} again to clear",
  },
  logButton: {
    log: "Log",
    logAgain: "Log again",
    loginToLog: "Login to log",
    loginToLogAgain: "Login to log again",
    yourReviews: "Your reviews",
    writeNew: "Log it again with a new review",
  },
  fallback: {
    invalidId: "Invalid {{noun}} id.",
    loadError: "Could not load this {{noun}} right now.",
    loadingFilm: "Loading film",
    loadingShow: "Loading show",
  },
  main: {
    castFallback: "Cast",
    atAGlanceAria: "At a glance",
    logsLine: "{{app}} · {{logs}}",
    tmdb: "TMDB",
    runtime: "Runtime",
    credits: "Credits",
    showLess: "Show less",
    moreCast: "+ {{count}} more cast",
  },
  reviews: {
    heading: "Reviews",
    sort: {
      popular: "Popular",
      recent: "Recent",
      following: "Following",
    },
    followingEmpty: "No reviews from people you follow yet.",
    loadMoreLoading: "Loading...",
    loadMore: "Load more reviews",
    unrated: "Unrated",
    spoilersShow: "Spoilers · show",
  },
  ratingBreakdown: {
    title: "Rating Breakdown",
  },
  unwatch: {
    title: "Mark as not watched?",
    descriptionMovie: "You've liked or rated this movie.",
    descriptionShow: "You've liked or rated this show.",
    confirm: "Mark not watched",
    clearLikeRating: "Also remove your like and rating",
    stayMovie: "Your logs and reviews stay.",
    stayShow: "Your logs and reviews stay; episode progress is cleared.",
  },
} as const;

export type EnMediaDetail = typeof enMediaDetail;
