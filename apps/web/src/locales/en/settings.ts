export const enSettings = {
  headerTitle: "Account Settings",
  sectionsAria: "Settings sections",
  accountLine: "@{{username}}{{theme}}",
  signOut: "Sign out",
  tabs: {
    profile: "Profile",
    theme: "Theme",
    language: "Language",
    auth: "Account & security",
    blocked: "Blocked & muted",
    data: "Your data",
    notifications: "Notifications",
    deleteAccount: "Delete account",
  },
  language: {
    title: "Language",
    description: "Choose the language for the interface and film metadata.",
    accountHint: "Your choice is saved to your account and this browser.",
    guestHint: "Your choice is saved in this browser.",
  },
} as const;

export type EnSettings = typeof enSettings;
