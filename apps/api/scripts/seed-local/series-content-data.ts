import type { UserKey } from "./accounts-data";
import type { SeriesKey } from "./catalog-series-data";
import type { SeedReviewText } from "./film-content-data";

export type EpisodePosition = [season: number, episode: number];
export type RatedEpisode = [season: number, episode: number, rating: number];

export type SeedSeriesLogSpec = {
  series: SeriesKey;
  daysAgo: number;
  rating?: number;
  rewatch?: boolean;
  liked?: boolean;
  note?: string;
  tags?: string[];
  review?: SeedReviewText;
};

export type SeedStandaloneSeriesReviewSpec = {
  series: SeriesKey;
  daysAgo: number;
  review: SeedReviewText;
};

export type SeedSeriesReviewSpec =
  | {
      kind: "season";
      season: number;
      daysAgo: number;
      review: SeedReviewText;
    }
  | {
      kind: "episode";
      season: number;
      episode: number;
      daysAgo: number;
      review: SeedReviewText;
    };

export type SeedSeriesTrackSpec = {
  series: SeriesKey;
  status: "watching" | "paused" | "dropped" | "watchlisted" | "completed";
  daysAgo: number;
  rating?: number;
  liked?: boolean;
  progress?: {
    season: number;
    throughEpisode: number;
    seasonRatings?: Record<number, number>;
    seasonLiked?: number[];
    likedEpisodes?: EpisodePosition[];
    ratedEpisodes?: RatedEpisode[];
  };
  reviews?: SeedSeriesReviewSpec[];
};

export type SeriesLogsContentSpec = {
  logs: SeedSeriesLogSpec[];
  standaloneReviews: SeedStandaloneSeriesReviewSpec[];
};

export const SERIES_LOGS: Record<UserKey, SeriesLogsContentSpec> = {
  demo: {
    logs: [
      {
        series: "breaking-bad",
        daysAgo: 5,
        rating: 9.5,
        liked: true,
        tags: ["favorite", "crime"],
        review: {
          text: "Breaking Bad is a machine for turning small compromises into irreversible ones. Watching Walt's pride eat every good intention is still gripping television, and the final stretch pays off years of setup. The show knows exactly when to hold a shot and let silence do the work.",
        },
      },
      {
        series: "fleabag",
        daysAgo: 15,
        rating: 9.5,
        liked: true,
        tags: ["favorite", "comedy"],
        review: {
          text: "Fleabag makes you laugh at the worst possible moments and then turns the camera around so you have to sit with why you were laughing. Season 2 is a flawless piece of writing, from the restaurant scene to the bus stop.",
        },
      },
      {
        series: "arcane",
        daysAgo: 30,
        rating: 9,
        liked: true,
        tags: ["animation", "favorite"],
        review: {
          text: "Arcane looks unbelievable, but it is the sister story that makes it work. Every action beat carries emotional weight, and the art direction gives both cities a real personality.",
        },
      },
    ],
    standaloneReviews: [
      {
        series: "chernobyl",
        daysAgo: 24,
        review: {
          text: "Chernobyl turns a bureaucratic disaster into a story about the cost of lies. The sound design alone made me tense, and the finale reframes everything as a moral argument instead of a checklist. Essential television.",
        },
      },
    ],
  },
  elif: {
    logs: [
      {
        series: "fleabag",
        daysAgo: 3,
        rating: 10,
        liked: true,
        tags: ["favorite", "rewatch"],
        review: {
          text: "Fleabag is sharp, rude and unexpectedly kind. Phoebe Waller-Bridge finds jokes in grief without ever making the grief smaller, and Andy Scott's score gives it a soft heartbeat. I already want to watch it again.",
        },
      },
      {
        series: "the-bear",
        daysAgo: 12,
        rating: 9,
        liked: true,
        tags: ["favorite", "comfort"],
        review: {
          text: "The Bear is less about food than about learning to accept care. The kitchen is loud and exhausting in exactly the right way, and the quiet moments — a shared cigarette, a walk-in — land like relief.",
        },
      },
    ],
    standaloneReviews: [],
  },
  mert: {
    logs: [
      {
        series: "breaking-bad",
        daysAgo: 2,
        rating: 10,
        liked: true,
        tags: ["favorite", "crime"],
        review: {
          text: "Breaking Bad is a Shakespearean tragedy about a man who mistakes his own ego for fate. The way the final season pulls every thread tight is still remarkable. It contains spoilers in its final act, but the journey is worth every minute.",
          containsSpoilers: true,
        },
      },
      {
        series: "chernobyl",
        daysAgo: 9,
        rating: 9.5,
        liked: true,
        tags: ["history", "favorite"],
        review: {
          text: "Chernobyl plays like a disaster film with the camera pointed at the paperwork. Every performance is grounded, and the series finds humanity in people who know they are already lost.",
        },
      },
      {
        series: "the-bear",
        daysAgo: 18,
        rating: 9,
        liked: true,
        note: "Watched with dinner. The restaurant episodes are a contact sport.",
        tags: ["drama", "rewatch"],
      },
    ],
    standaloneReviews: [],
  },
  zeynep: {
    logs: [
      {
        series: "arcane",
        daysAgo: 2,
        rating: 9.5,
        liked: true,
        tags: ["favorite", "animation"],
        review: {
          text: "Arcane is the rare adaptation that feels like it was always meant to exist. The character designs are stunning, and every fight scene is staged like a painting in motion. I watched the last act twice.",
        },
      },
      {
        series: "fleabag",
        daysAgo: 8,
        rating: 9,
        liked: true,
        tags: ["comedy", "favorite"],
        review: {
          text: "It takes a special kind of show to be this funny while being a long conversation with grief. Every glance to camera feels like a secret you are finally trusted with.",
        },
      },
      {
        series: "the-bear",
        daysAgo: 17,
        rating: 8.5,
        note: "The birthday episode is absolutely chaotic in the best way.",
        tags: ["drama"],
      },
    ],
    standaloneReviews: [],
  },
  can: {
    logs: [
      {
        series: "leftovers",
        daysAgo: 11,
        rating: 9,
        liked: true,
        tags: ["favorite", "mystery"],
        review: {
          text: "The Leftovers is not interested in explaining the departure, and that is exactly why it works. It uses the strange premise to get at ordinary grief, faith and the people who refuse to give up on each other. The third season is a strange, beautiful farewell.",
        },
      },
      {
        series: "chernobyl",
        daysAgo: 25,
        rating: 9,
        liked: true,
        tags: ["history"],
      },
    ],
    standaloneReviews: [],
  },
  selin: {
    logs: [
      {
        series: "leftovers",
        daysAgo: 4,
        rating: 9.5,
        liked: true,
        tags: ["favorite", "slow burn"],
        review: {
          text: "The Leftovers is a show about how people keep going after something impossible happens. It is sometimes unbearable and often very funny, with a score that knows exactly when to let the silence stretch. I have never seen a series treat uncertainty with this much respect.",
        },
      },
      {
        series: "chernobyl",
        daysAgo: 7,
        rating: 9,
        liked: true,
        note: "A devastating companion to any history of the Soviet Union.",
        tags: ["history"],
      },
    ],
    standaloneReviews: [
      {
        series: "fleabag",
        daysAgo: 16,
        review: {
          text: "Fleabag is a small miracle of tone: sharp, filthy and somehow deeply kind. The second season's restaurant scenes are as good as television gets.",
        },
      },
    ],
  },
  siteadmin: {
    logs: [
      {
        series: "breaking-bad",
        daysAgo: 10,
        rating: 9,
        liked: true,
        note: "Caught up during a quiet weekend on call.",
        tags: ["crime", "classic"],
      },
    ],
    standaloneReviews: [],
  },
};
