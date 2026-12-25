export const enSocial = {
  suggestions: {
    loading: "Loading people to follow",
    error: "Could not load suggestions right now.",
    empty: "No one to suggest yet. Check back once more people join.",
  },
  suggestionReason: {
    agrees: "Agrees on {{title}}",
    agreesWithCount: "Agrees on {{title}} · {{formatted}} titles in common",
    watchedOne: "Watched one of your titles",
    watchedMany: "Watched {{formatted}} of your titles",
    popular: "Popular on Interis · {{followers}}",
    followerOne: "{{formatted}} follower",
    followerMany: "{{formatted}} followers",
    active: "Active on Interis",
  },
  follow: {
    follow: "Follow",
    following: "Following",
    unfollow: "Unfollow",
    followAria: "{{label}} @{{username}}",
    unfollowAria: "Unfollow @{{username}}",
  },
} as const;

export type EnSocial = typeof enSocial;
