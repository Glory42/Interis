export const enMedia = {
  archiveCountOne: "{{formattedCount}} title",
  archiveCountMany: "{{formattedCount}} titles",
  watchedOn: "Watched {{date}}",
  airDay: {
    today: "Today",
    tomorrow: "Tomorrow",
    inDays: "In {{count}} days",
  },
} as const;

export type EnMedia = typeof enMedia;
