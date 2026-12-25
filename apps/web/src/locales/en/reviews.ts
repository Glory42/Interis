export const enReviews = {
  chooser: {
    closeAria: "Close review chooser",
    pickTitle: "Pick a review to edit",
    editOwnFrom: "Edit your review from {{date}}",
    editExisting: "Edit an existing review ({{number}})",
  },
  editDialog: {
    closeAria: "Close review edit dialog",
    title: "EDIT REVIEW",
    reviewAria: "Review",
    cancel: "cancel",
    saving: "saving",
    save: "save",
    error: "Could not update review.",
  },
  toasts: {
    likeError: "Couldn't like this review",
    unlikeError: "Couldn't unlike this review",
  },
} as const;

export type EnReviews = typeof enReviews;
