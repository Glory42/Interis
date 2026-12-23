import type { UserKey } from "./accounts-data";
import type { SeedSeriesTrackSpec } from "./series-content-data";

export const SERIES_TRACKS: Record<UserKey, SeedSeriesTrackSpec[]> = {
  demo: [
    {
      series: "severance",
      status: "watching",
      daysAgo: 1,
      rating: 9.5,
      liked: true,
      progress: {
        season: 2,
        throughEpisode: 4,
        seasonRatings: { 1: 9.5 },
        seasonLiked: [1],
        likedEpisodes: [
          [1, 9],
          [2, 1],
          [2, 4],
        ],
        ratedEpisodes: [
          [1, 9, 9.5],
          [2, 4, 9],
        ],
      },
      reviews: [
        {
          kind: "season",
          season: 1,
          daysAgo: 18,
          review: {
            text: "Season one is a masterclass in tension built out of fluorescent corridors and tiny rebellions. The finale left me staring at a wall.",
          },
        },
        {
          kind: "episode",
          season: 2,
          episode: 4,
          daysAgo: 1,
          review: {
            text: "That final hallway sequence had me holding my breath. Hecker and Dylan remain the best double act on television.",
          },
        },
      ],
    },
    { series: "leftovers", status: "watchlisted", daysAgo: 20 },
    { series: "the-bear", status: "watchlisted", daysAgo: 9 },
  ],
  elif: [
    {
      series: "severance",
      status: "watching",
      daysAgo: 2,
      rating: 9,
      liked: true,
      progress: {
        season: 1,
        throughEpisode: 6,
        seasonLiked: [1],
        likedEpisodes: [
          [1, 1],
          [1, 6],
        ],
        ratedEpisodes: [[1, 6, 9]],
      },
      reviews: [
        {
          kind: "episode",
          season: 1,
          episode: 6,
          daysAgo: 2,
          review: {
            text: "The perpetuity wing and the wellness session both work so well as satire. I am completely hooked on the office politics.",
          },
        },
      ],
    },
    { series: "leftovers", status: "watchlisted", daysAgo: 18 },
  ],
  mert: [
    {
      series: "dark",
      status: "paused",
      daysAgo: 14,
      progress: {
        season: 1,
        throughEpisode: 3,
        ratedEpisodes: [[1, 3, 8]],
      },
    },
    { series: "leftovers", status: "watchlisted", daysAgo: 25 },
    { series: "severance", status: "watchlisted", daysAgo: 6 },
  ],
  zeynep: [{ series: "severance", status: "watchlisted", daysAgo: 9 }],
  can: [
    {
      series: "dark",
      status: "watching",
      daysAgo: 1,
      rating: 9.5,
      liked: true,
      progress: {
        season: 2,
        throughEpisode: 3,
        seasonRatings: { 1: 9 },
        seasonLiked: [1],
        likedEpisodes: [
          [1, 10],
          [2, 1],
          [2, 3],
        ],
        ratedEpisodes: [
          [1, 10, 9.5],
          [2, 3, 9],
        ],
      },
      reviews: [
        {
          kind: "season",
          season: 1,
          daysAgo: 20,
          review: {
            text: "I needed a whiteboard by episode five, in the best possible way. Dark's first season is an immaculately constructed knot of family trees and clocks.",
          },
        },
        {
          kind: "episode",
          season: 2,
          episode: 3,
          daysAgo: 1,
          review: {
            text: "The slow zoom on the cavern entrance gave me chills. Every timeline is starting to rhyme.",
          },
        },
      ],
    },
    {
      series: "severance",
      status: "watching",
      daysAgo: 3,
      rating: 9,
      progress: {
        season: 1,
        throughEpisode: 7,
        likedEpisodes: [
          [1, 1],
          [1, 7],
        ],
        ratedEpisodes: [[1, 7, 9.5]],
      },
      reviews: [
        {
          kind: "episode",
          season: 1,
          episode: 7,
          daysAgo: 3,
          review: {
            text: "The museum of Lumon's history plus the hallway finale make this the strongest episode of the season so far.",
          },
        },
      ],
    },
    { series: "the-bear", status: "watchlisted", daysAgo: 15 },
  ],
  selin: [
    {
      series: "the-bear",
      status: "watching",
      daysAgo: 2,
      rating: 9,
      liked: true,
      progress: {
        season: 1,
        throughEpisode: 5,
        seasonLiked: [1],
        likedEpisodes: [[1, 5]],
        ratedEpisodes: [[1, 5, 9]],
      },
      reviews: [
        {
          kind: "episode",
          season: 1,
          episode: 5,
          daysAgo: 2,
          review: {
            text: "The single-take episode is a pressure cooker. I forgot to breathe for most of it.",
          },
        },
      ],
    },
    {
      series: "severance",
      status: "paused",
      daysAgo: 13,
      progress: {
        season: 1,
        throughEpisode: 2,
      },
    },
    { series: "dark", status: "watchlisted", daysAgo: 21 },
  ],
  siteadmin: [{ series: "severance", status: "watchlisted", daysAgo: 4 }],
};
