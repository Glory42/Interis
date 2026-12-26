export const enDiary = {
  entry: {
    posterAlt: "{{title}} poster",
    watchedLogged: "Watched {{watchedDate}} • Logged {{loggedDate}}",
    score: "Score: {{rating}}",
    rewatch: "Rewatch",
    spoilers: "Spoilers",
    reviewCreated: "Review created on {{date}}",
  },
} as const;

export type EnDiary = typeof enDiary;
