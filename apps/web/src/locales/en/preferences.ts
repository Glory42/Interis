export const enPreferences = {
  title: "Preferences",
  description: "Choose your look and language — changes apply instantly.",
  loading: "Loading preferences",
  saving: "Saving…",
  theme: {
    heading: "Theme",
    aria: "Theme",
    current: "Current",
    default: "Default",
    secret: "Secret",
    preview: {
      diary: "Diary",
      screeningRoom: "Screening room",
      meta: "Late Night, Lights Low · 12 films",
    },
  },
  language: {
    heading: "Language",
    aria: "Language",
    accountHint: "Your choice is saved to your account and this browser.",
    options: {
      en: {
        name: "English",
        tagline: "English interface",
      },
      tr: {
        name: "Türkçe",
        tagline: "Türkçe arayüz",
      },
    },
  },
} as const;

export type EnPreferences = typeof enPreferences;
