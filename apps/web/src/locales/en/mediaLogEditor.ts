export const enMediaLogEditor = {
  mode: {
    log: "Log",
    edit: "Edit log",
    review: "Review",
  },
  actions: {
    post: "Post",
    save: "Save",
    postReview: "Post review",
    saveLog: "Save log",
    saving: "Saving…",
    deleteLog: "Delete log",
  },
  rating: "Rating",
  review: {
    label: "Review",
    placeholderMovie: "Share your thoughts about this movie...",
    placeholderSeries: "Share your thoughts about this series...",
    containsSpoilers: "Contains spoilers",
  },
  when: {
    watched: "Watched",
    watchedOn: "Watched on",
    rewatch: "Rewatch",
    firstWatch: "First watch",
  },
  privateFields: {
    tags: "Tags",
    privateNote: "Private note",
    notePlaceholder: "Only you can see this.",
    addNote: "Add a private note",
  },
  tagInput: {
    invalid: "Tags are up to {{max}} letters, numbers, spaces, - _ or '.",
    full: "Up to {{max}} tags per log.",
    remove: "Remove tag {{tag}}",
    aria: "Add a tag",
    placeholderEmpty: "cinema, with mom, rewatch-night…",
    placeholderMore: "Add a tag",
  },
  closeReviewModal: "Close review modal",
  deleteConfirm: {
    title: "Delete this log?",
    descriptionWithReview: "The review you wrote with it stays on your profile.",
    descriptionPlain: "This can't be undone.",
    confirm: "Delete",
    error: "Could not delete log.",
    alsoUnwatchFilm: "Also mark as not watched",
    alsoUnwatchSeries: "Also unmark the series and its episodes watched",
    unwatchHint: "Only if this is your last log of it. Your like and rating stay.",
  },
  errors: {
    saveFailed: "Could not save this log right now.",
  },
} as const;

export type EnMediaLogEditor = typeof enMediaLogEditor;
