export const enCommon = {
  appName: "Interis",
  week: {
    label: "WK {{week}} · {{range}}",
  },
  meta: {
    title: "Interis",
    description:
      "Log watches, write reviews, follow friends, and browse a movie and TV archive.",
    projectionBoothTitle: "Projection Booth · Interis",
  },
  footer: {
    motto: "Logged, not filtered",
    mottoLateShow: "Late show · back tomorrow",
    mottoRedRoom: "Merry screening · logged, not filtered",
    developer: "Developer",
    docs: "Docs",
    productNav: "Footer",
    legalNav: "Legal",
    legalLabels: {
      privacy: "Privacy",
      terms: "Terms",
      cookies: "Cookies",
      kvkk: "KVKK",
      privacyTr: "Gizlilik (TR)",
      termsTr: "Koşullar (TR)",
      cookiesTr: "Çerezler (TR)",
    },
  },
  notFound: {
    slate: "Reel 404 · Scene missing",
    title: "Cut to black.",
    description:
      "That frame isn't in the reel. The link may be mistyped, or the page may have been cut.",
    backHome: "Back to home",
    search: "Search",
    browseFilms: "Browse films",
  },
  routeError: {
    kicker: "Route Error",
    title: "Something went wrong",
    unexpected: "Unexpected route error.",
    retry: "Retry",
    titles: {
      shell: "Application shell failed to load",
      home: "Could not load home feed",
      settings: "Settings unavailable",
      admin: "Admin unavailable",
      season: "Season unavailable",
      upNext: "Up next unavailable",
      serialArchive: "Serial archive unavailable",
      serialDetail: "Serial detail unavailable",
      movieArchive: "Movie archive unavailable",
      movieDetail: "Movie detail unavailable",
      profile: "Profile unavailable",
    },
  },
  toaster: {
    dismiss: "Dismiss message",
  },
  states: {
    tryAgain: "Try again",
  },
  toast: {
    languageErrorTitle: "Couldn't change language",
    languageErrorDetail: "Your language wasn't saved. Please try again.",
    themeErrorTitle: "Couldn't change theme",
    themeErrorDetail: "Your theme wasn't saved. Please try again.",
  },
  apiErrors: {
    network: "Unable to reach the server. Check your connection and try again.",
    timeout: "The request timed out. Please try again.",
    unauthorized: "Please sign in to continue.",
    forbidden: "You don't have permission to do that.",
    notFound: "We couldn't find what you were looking for.",
    conflict: "That conflicts with the current state. Refresh and try again.",
    validation: "Please check the highlighted fields and try again.",
    badRequest: "That request couldn't be completed. Check the details and try again.",
    tooManyRequests: "Too many requests. Please wait a moment and try again.",
    serviceUnavailable: "The service is temporarily unavailable. Please try again shortly.",
    serverError: "Something went wrong on our side. Please try again.",
    passwordResetRequired:
      "An admin asked you to reset your password. Use your recovery question to set a new one.",
    payloadTooLarge: "That file or request is too large.",
    malformedBody: "We couldn't read that request. Please try again.",
    corsNotAllowed: "This origin isn't allowed to make that request.",
    generic: "Something went wrong. Please try again.",
  },
} as const;

export type EnCommon = typeof enCommon;
