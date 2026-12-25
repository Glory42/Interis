export const enMediaFollowing = {
  panel: {
    aria: "From people you follow",
    avg: "avg",
    more: "+ {{formattedCount}} more",
  },
  summary: {
    filmOne: "{{formattedCount}} person you follow watched this",
    filmMany: "{{formattedCount}} people you follow watched this",
    tvOne: "{{formattedCount}} person you follow watch this",
    tvMany: "{{formattedCount}} people you follow watch this",
  },
  status: {
    watching: "Watching",
    paused: "Paused",
    dropped: "Dropped",
    completed: "Completed",
    watched: "Watched",
    rated: "Rated",
    reviewed: "Reviewed",
  },
  person: {
    profileAria: "{{name}}'s profile",
    review: "Review",
  },
} as const;

export type EnMediaFollowing = typeof enMediaFollowing;
