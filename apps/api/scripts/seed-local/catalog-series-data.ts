import { genres, type SeedGenre } from "./catalog-genres";

export const SERIES_KEYS = [
  "breaking-bad",
  "dark",
  "severance",
  "the-bear",
  "fleabag",
  "arcane",
  "leftovers",
  "chernobyl",
] as const;

export type SeriesKey = (typeof SERIES_KEYS)[number];

export type SeedSeriesDefinition = {
  key: SeriesKey;
  tmdbId: number;
  title: string;
  originalTitle: string | null;
  posterPath: string | null;
  backdropPath: string | null;
  firstAirDate: string;
  firstAirYear: number;
  lastAirDate: string | null;
  creator: string;
  network: string;
  episodeRuntime: number;
  // Episodes per regular season (season 1 first); drives seeded episode progress.
  seasonEpisodes: number[];
  status: string;
  overview: string;
  tagline: string | null;
  languageCode: string;
  genres: SeedGenre[];
};

export const SERIES: SeedSeriesDefinition[] = [
  {
    key: "breaking-bad",
    tmdbId: 89000001,
    title: "Breaking Bad",
    originalTitle: "Breaking Bad",
    posterPath: "/ggFHVNu6YYI5L9pCfOacjizRGt.jpg",
    backdropPath: null,
    firstAirDate: "2008-01-20",
    firstAirYear: 2008,
    lastAirDate: "2013-09-29",
    creator: "Vince Gilligan",
    network: "AMC",
    episodeRuntime: 47,
    seasonEpisodes: [7, 13, 13, 13, 16],
    status: "Ended",
    overview:
      "A chemistry teacher diagnosed with cancer turns to manufacturing methamphetamine, pulling his family and former student into a criminal empire.",
    tagline: "Change the equation.",
    languageCode: "en",
    genres: genres("Crime", "Drama", "Thriller"),
  },
  {
    key: "dark",
    tmdbId: 89000002,
    title: "Dark",
    originalTitle: "Dark",
    posterPath: "/apbrbWs8M9lyOpJYU5WXrpFbk1Z.jpg",
    backdropPath: null,
    firstAirDate: "2017-12-01",
    firstAirYear: 2017,
    lastAirDate: "2020-06-27",
    creator: "Baran bo Odar",
    network: "Netflix",
    episodeRuntime: 60,
    seasonEpisodes: [10, 8, 8],
    status: "Ended",
    overview:
      "When two children vanish from a small German town, four families uncover a time-travel mystery spanning generations.",
    tagline: "Everything is connected.",
    languageCode: "de",
    genres: genres("Science Fiction", "Drama", "Mystery"),
  },
  {
    key: "severance",
    tmdbId: 89000003,
    title: "Severance",
    originalTitle: "Severance",
    posterPath: "/lFf6LLrQjYldcZItzOkGmMMigP7.jpg",
    backdropPath: null,
    firstAirDate: "2022-02-18",
    firstAirYear: 2022,
    lastAirDate: null,
    creator: "Dan Erickson",
    network: "Apple TV+",
    episodeRuntime: 48,
    seasonEpisodes: [9, 10],
    status: "Returning Series",
    overview:
      "Employees at Lumon Industries undergo a procedure that separates their work memories from their personal lives — until the boundary starts to crack.",
    tagline: "Who are you at work?",
    languageCode: "en",
    genres: genres("Science Fiction", "Drama", "Mystery"),
  },
  {
    key: "the-bear",
    tmdbId: 89000004,
    title: "The Bear",
    originalTitle: "The Bear",
    posterPath: "/sHFlbKS3WLqMnp9t2ghADIJFnuQ.jpg",
    backdropPath: null,
    firstAirDate: "2022-06-23",
    firstAirYear: 2022,
    lastAirDate: null,
    creator: "Christopher Storer",
    network: "FX on Hulu",
    episodeRuntime: 30,
    seasonEpisodes: [8, 10, 10],
    status: "Returning Series",
    overview:
      "A fine-dining chef returns home to run his late brother's chaotic Chicago sandwich shop and the family he left behind.",
    tagline: "Every second counts.",
    languageCode: "en",
    genres: genres("Comedy", "Drama"),
  },
  {
    key: "fleabag",
    tmdbId: 89000005,
    title: "Fleabag",
    originalTitle: "Fleabag",
    posterPath: null,
    backdropPath: null,
    firstAirDate: "2016-07-21",
    firstAirYear: 2016,
    lastAirDate: "2019-04-08",
    creator: "Phoebe Waller-Bridge",
    network: "BBC Three",
    episodeRuntime: 27,
    seasonEpisodes: [6, 6],
    status: "Ended",
    overview:
      "A dry-witted, grief-stricken café owner navigates London life, family and disastrous romance while constantly breaking the fourth wall.",
    tagline: "A comedy about a woman who is trying.",
    languageCode: "en",
    genres: genres("Comedy", "Drama"),
  },
  {
    key: "arcane",
    tmdbId: 89000006,
    title: "Arcane",
    originalTitle: "Arcane",
    posterPath: null,
    backdropPath: null,
    firstAirDate: "2021-11-06",
    firstAirYear: 2021,
    lastAirDate: "2024-11-23",
    creator: "Christian Linke, Alex Yee",
    network: "Netflix",
    episodeRuntime: 42,
    seasonEpisodes: [9, 9],
    status: "Ended",
    overview:
      "Two sisters end up on opposite sides of a conflict between a gleaming utopia and a polluted undercity, powered by forbidden magic.",
    tagline: "Two sisters. Two sides.",
    languageCode: "en",
    genres: genres("Animation", "Science Fiction", "Action"),
  },
  {
    key: "leftovers",
    tmdbId: 89000007,
    title: "The Leftovers",
    originalTitle: "The Leftovers",
    posterPath: null,
    backdropPath: null,
    firstAirDate: "2014-06-29",
    firstAirYear: 2014,
    lastAirDate: "2017-06-04",
    creator: "Damon Lindelof",
    network: "HBO",
    episodeRuntime: 60,
    seasonEpisodes: [10, 8, 10],
    status: "Ended",
    overview:
      "Three years after 2% of the world's population vanished without explanation, the survivors try to make sense of what remains.",
    tagline: "Let the mystery be.",
    languageCode: "en",
    genres: genres("Drama", "Fantasy", "Mystery"),
  },
  {
    key: "chernobyl",
    tmdbId: 89000008,
    title: "Chernobyl",
    originalTitle: "Chernobyl",
    posterPath: null,
    backdropPath: null,
    firstAirDate: "2019-05-06",
    firstAirYear: 2019,
    lastAirDate: "2019-06-03",
    creator: "Craig Mazin",
    network: "HBO",
    episodeRuntime: 67,
    seasonEpisodes: [5],
    status: "Ended",
    overview:
      "The story of the 1986 nuclear disaster and the people who sacrificed themselves to contain its fallout.",
    tagline: "The cost of lies.",
    languageCode: "en",
    genres: genres("Drama", "History"),
  },
];
