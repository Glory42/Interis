export const enOnboarding = {
  meta: {
    title: "Welcome · Interis",
    description:
      "Pick films and series you've seen, then follow people whose taste overlaps yours.",
  },
  routeError: {
    title: "Could not load onboarding",
  },
  page: {
    welcome: "Interis · Welcome, {{username}}",
    step: "Step {{step}} of {{total}}",
    finishError: "Couldn't finish setup. Try again.",
  },
  taste: {
    title: "What have you watched?",
    description:
      "Tap the films and series you've seen. We'll use them to find people with your taste. Nothing here posts to anyone's feed.",
    loading: "Loading titles",
    loadError:
      "Couldn't load titles right now. You can skip this step and log films later.",
    saveError: "Couldn't save your picks. Try again.",
    skip: "Skip",
    marked: "{{total}} marked",
    continue: "Continue",
  },
  rating: {
    prompt: "Tap what you've seen. You can rate each one too, if you like.",
    prefix: "Rate ",
    optional: " · optional",
    aria: "Your rating for {{title}}, out of 10",
  },
  tile: {
    film: "Film",
    tv: "TV",
  },
  people: {
    title: "People to follow",
    description:
      "Ranked by how much your taste overlaps. Their diaries and reviews show up in your feed.",
    empty:
      "No one to suggest yet. You can find people from any review or profile later.",
    back: "Back",
    skip: "Skip",
    goToFeed: "Go to your feed",
  },
} as const;
