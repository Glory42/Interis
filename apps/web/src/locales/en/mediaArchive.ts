export const enMediaArchive = {
  loadingTitles: "Loading titles",
  page: {
    countLine: "{{countLabel}} · logged, not filtered.",
    showMore: "Show more",
    loadingMore: "Loading…",
  },
  filters: {
    showingPrefix: "Showing ",
    separator: ", ",
    languagePrefix: ", in ",
    sentenceEnd: ".",
    everyGenreWord: "every genre",
    everyGenreLabel: "Every genre",
    anyLanguageWord: "any language",
    allLanguages: "All languages",
    periods: {
      allTime: "All time",
      thisYear: "This year",
      last10Years: "Last 10 years",
      thisWeek: "This week",
      today: "Today",
    },
  },
  spotlight: {
    loading: "Loading {{mode}} {{kind}}",
    slate: "{{app}} · {{kind}} · {{mode}}",
    regionLabel: "{{mode}} {{kind}}",
    reel: "Reel {{position}}/{{total}}",
    reelWithRating: "Reel {{position}}/{{total}} · TMDB {{rating}}",
    showItem: "Show {{index}} of {{count}}",
  },
  card: {
    tmdbRating: "TMDB {{rating}}",
  },
} as const;

export type EnMediaArchive = typeof enMediaArchive;
