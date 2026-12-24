import type { UserKey } from "./accounts-data";

export type SeedFollowSpec = {
  follower: UserKey;
  following: UserKey;
  daysAgo: number;
};

export type SeedPostCommentSpec = {
  user: UserKey;
  content: string;
};

export type SeedPostSpec = {
  slug: string;
  user: UserKey;
  content: string;
  daysAgo: number;
  likes: UserKey[];
  comments: SeedPostCommentSpec[];
};

export const FOLLOWS: SeedFollowSpec[] = [
  { follower: "demo", following: "elif", daysAgo: 80 },
  { follower: "demo", following: "mert", daysAgo: 70 },
  { follower: "demo", following: "zeynep", daysAgo: 60 },
  { follower: "demo", following: "can", daysAgo: 50 },
  { follower: "demo", following: "selin", daysAgo: 40 },
  { follower: "elif", following: "demo", daysAgo: 78 },
  { follower: "elif", following: "mert", daysAgo: 65 },
  { follower: "elif", following: "zeynep", daysAgo: 55 },
  { follower: "mert", following: "demo", daysAgo: 76 },
  { follower: "mert", following: "elif", daysAgo: 62 },
  { follower: "mert", following: "can", daysAgo: 48 },
  { follower: "zeynep", following: "demo", daysAgo: 72 },
  { follower: "zeynep", following: "elif", daysAgo: 58 },
  { follower: "zeynep", following: "selin", daysAgo: 44 },
  { follower: "can", following: "demo", daysAgo: 70 },
  { follower: "can", following: "mert", daysAgo: 54 },
  { follower: "can", following: "zeynep", daysAgo: 42 },
  { follower: "can", following: "selin", daysAgo: 30 },
  { follower: "selin", following: "demo", daysAgo: 68 },
  { follower: "selin", following: "elif", daysAgo: 50 },
  { follower: "selin", following: "zeynep", daysAgo: 28 },
  { follower: "siteadmin", following: "demo", daysAgo: 100 },
];

export const POSTS: SeedPostSpec[] = [
  {
    slug: "perfect-days-sunday",
    user: "demo",
    content:
      "Finally caught Perfect Days on a quiet Sunday. Wenders makes doing the laundry feel like a prayer.",
    daysAgo: 0,
    likes: ["elif", "zeynep", "selin"],
    comments: [
      { user: "zeynep", content: "The cassette soundtrack is everything." },
      { user: "selin", content: "That last shot stayed with me for days." },
    ],
  },
  {
    slug: "interstellar-hot-take",
    user: "demo",
    content:
      "Hot take: the first 20 minutes of Interstellar are better than the entire third act.",
    daysAgo: 4,
    likes: ["can", "mert"],
    comments: [{ user: "can", content: "The docking scene erasure will not stand." }],
  },
  {
    slug: "severance-elevator",
    user: "demo",
    content:
      "Started Severance season 2 last night. The elevator ding is going to live in my head rent-free.",
    daysAgo: 9,
    likes: ["elif", "can"],
    comments: [{ user: "can", content: "Wait until the hallway scene." }],
  },
  {
    slug: "portrait-detail",
    user: "elif",
    content:
      "Rewatched Portrait of a Lady on Fire and noticed a whole new detail in the last shot. I love this film.",
    daysAgo: 1,
    likes: ["demo", "zeynep", "selin"],
    comments: [{ user: "demo", content: "That final page-turn is unbeatable." }],
  },
  {
    slug: "fleabag-22-minutes",
    user: "elif",
    content: "Fleabag season 2 episode 1 is a perfect 22 minutes of television.",
    daysAgo: 6,
    likes: ["demo", "selin"],
    comments: [{ user: "selin", content: "The restaurant scene alone!" }],
  },
  {
    slug: "godfather-big-screen",
    user: "mert",
    content:
      "The Godfather is on the big screen this weekend. Do not wait for streaming.",
    daysAgo: 2,
    likes: ["demo", "can"],
    comments: [{ user: "can", content: "Booked for Saturday." }],
  },
  {
    slug: "breaking-bad-ranking",
    user: "mert",
    content:
      "Ranking every Breaking Bad season is a trap and I am walking straight into it.",
    daysAgo: 12,
    likes: ["demo", "elif", "can"],
    comments: [{ user: "elif", content: "Season 4 is the answer and I will not be taking questions." }],
  },
  {
    slug: "arcane-rewatch",
    user: "zeynep",
    content: "Finished Arcane and immediately wanted to start it over. The animation is unreal.",
    daysAgo: 3,
    likes: ["demo", "elif", "can"],
    comments: [{ user: "demo", content: "The sister scenes destroyed me." }],
  },
  {
    slug: "spirited-away-subs",
    user: "zeynep",
    content: "Subtitles or dub? For Spirited Away I still need the original Japanese track.",
    daysAgo: 8,
    likes: ["elif", "selin"],
    comments: [],
  },
  {
    slug: "dark-whiteboard",
    user: "can",
    content:
      "Dark is the only show where I need a whiteboard just to watch TV. Episode 3 and I am already drawing arrows.",
    daysAgo: 5,
    likes: ["mert", "demo", "zeynep"],
    comments: [{ user: "mert", content: "Just you wait." }],
  },
  {
    slug: "hereditary-comedy",
    user: "can",
    content:
      "Hereditary is a comedy if you watch it through your fingers. Anyway, I am never sleeping again.",
    daysAgo: 10,
    likes: ["zeynep", "selin"],
    comments: [],
  },
  {
    slug: "perfect-days-arthouse",
    user: "selin",
    content:
      "Perfect Days is showing at the local arthouse this week — bring a friend and stay for the credits.",
    daysAgo: 7,
    likes: ["demo", "elif", "zeynep"],
    comments: [{ user: "demo", content: "Already planning a second watch." }],
  },
  {
    slug: "archive-new-faces",
    user: "siteadmin",
    content:
      "The archive has a few new faces this week. If you see a missing poster or a stray genre, send a report our way.",
    daysAgo: 14,
    likes: ["demo", "mert"],
    comments: [],
  },
];

export const REVIEW_COMMENT_TEMPLATES = [
  "This review convinced me to finally press play on {title}.",
  "{title} just moved to the top of my watchlist.",
  "Great write-up — you put into words what I felt about {title}.",
  "Hard agree. {title} has stayed with me for weeks.",
  "Now I need to rewatch {title} with this in mind.",
  "This is exactly why I love reading reviews here.",
  "Adding {title} to my weekend queue.",
  "Beautifully put. That final paragraph is spot on.",
];
