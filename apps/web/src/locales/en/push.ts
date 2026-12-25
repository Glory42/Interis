export const enPush = {
  device: {
    checking: "Checking this device…",
    label: "Push notifications on this device",
    notes: {
      unsupported: "This browser can't receive push notifications.",
      needsInstall:
        "On iPhone and iPad, push only works in the installed app: tap Share, then Add to Home Screen, open Interis from your Home Screen and turn this on there.",
      blocked:
        "Notifications are blocked for this site. Allow them in your browser's site settings, then come back here.",
    },
    onNote: "This device gets a notification even when Interis is closed.",
    offNote: "Your browser will ask for permission when you turn this on.",
    errors: {
      blocked: "Notifications are blocked for this site.",
      dismissed: "You didn't allow notifications, so push stays off.",
      generic: "Couldn't change push on this device. Try again.",
    },
  },
  preferences: {
    loadError: "Couldn't load your push settings.",
    loading: "Loading push settings",
    heading: "Push me about",
    saveError: "Couldn't save that change.",
    categories: {
      follows: {
        label: "Followers and list invites",
        hint: "Someone follows you, invites you to a list or joins yours",
      },
      likes: {
        label: "Likes",
        hint: "On your reviews, posts and activity",
      },
      comments: {
        label: "Comments",
        hint: "On your reviews and posts",
      },
      moderation: {
        label: "Moderation notices",
        hint: "A moderator removed something of yours",
      },
    },
  },
  permissionErrors: {
    blocked: "Notifications are blocked",
    notAllowed: "Notifications weren't allowed",
  },
  serviceWorkerTimeout: "The service worker isn't running",
} as const;

export type EnPush = typeof enPush;
