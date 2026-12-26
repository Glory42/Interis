export const enReports = {
  dialog: {
    titles: {
      review: "Report review",
      post: "Report post",
      comment: "Report comment",
      list: "Report list",
    },
    reasons: {
      spam: "Spam",
      harassment: "Harassment",
      inappropriate: "Inappropriate content",
      other: "Other",
    },
    closeAria: "Close report dialog",
    detailsPlaceholder: "Additional details (optional)",
    thanks: "Thanks — this has been reported for review.",
    close: "Close",
    cancel: "cancel",
    submitting: "submitting",
    submit: "submit report",
    errorFallback: "Could not submit report.",
  },
} as const;

export type EnReports = typeof enReports;
