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
    followBack: "Follow back",
  },
  followList: {
    followersTitle: "Followers",
    followingTitle: "Following",
    closeFollowersAria: "Close followers dialog",
    closeFollowingAria: "Close following dialog",
    loadingFollowers: "Loading followers",
    loadingFollowing: "Loading following",
    errorFollowers: "Could not load followers.",
    errorFollowing: "Could not load following.",
    emptyFollowers: "No followers yet.",
    emptyFollowing: "Not following anyone yet.",
    removeAria: "Remove @{{username}} from your followers",
    removeTitle: "Remove follower",
  },
} as const;

export type EnSocial = typeof enSocial;
