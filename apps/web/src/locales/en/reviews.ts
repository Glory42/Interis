export const enReviews = {
  chooser: {
    closeAria: "Close review chooser",
    pickTitle: "Pick a review to edit",
    editOwnFrom: "Edit your review from {{date}}",
    editExisting: "Edit an existing review ({{number}})",
  },
} as const;

export type EnReviews = typeof enReviews;
