export const enMedia = {
  archiveCountOne: "{{formattedCount}} title",
  archiveCountMany: "{{formattedCount}} titles",
  watchedOn: "Watched {{date}}",
  airDay: {
    today: "Today",
    tomorrow: "Tomorrow",
    inDays: "In {{count}} days",
  },
  kinds: {
    film: "Film",
    tv: "TV",
  },
  nouns: {
    movie: "movie",
    series: "series",
  },
  actions: {
    watched: "Watched",
    watch: "Watch",
    liked: "Liked",
    like: "Like",
    watchlisted: "Watchlisted",
    watchlist: "Watchlist",
  },
  cancel: "Cancel",
  confirm: "Confirm",
  episodeName: "Episode {{number}}",
  posterAlt: "{{title}} poster",
  avatarAlt: "{{username}} avatar",
  noArt: "No Art",
  placeholders: {
    poster: "No Poster",
    backdrop: "No Backdrop",
    still: "No Still",
    avatar: "User",
  },
  spoilers: "Spoilers",
  toasts: {
    filmError: "Couldn't update this movie",
  },
  logCount: {
    one: "log",
    other: "logs",
  },
} as const;

export type EnMedia = typeof enMedia;
