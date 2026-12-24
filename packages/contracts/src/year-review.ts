import { z } from "zod";
import { mediaTypeSchema } from "./shared";

export const yearReviewDepthSchema = z.enum(["empty", "thin", "full"]);

export const yearReviewTitleSchema = z.object({
  mediaType: mediaTypeSchema,
  tmdbId: z.number(),
  title: z.string(),
  posterPath: z.string().nullable(),
  backdropPath: z.string().nullable(),
  releaseYear: z.number().nullable(),
  translationFallback: z.boolean().default(false),
});

export const yearReviewRankedTitleSchema = yearReviewTitleSchema.extend({
  rating: z.number().nullable(),
  logCount: z.number(),
  watchedDate: z.string(),
});

export const yearReviewSpotlightReviewSchema = z.object({
  id: z.string(),
  excerpt: z.string(),
  containsSpoilers: z.boolean(),
});

export const yearReviewSpotlightTitleSchema = yearReviewRankedTitleSchema.extend({
  review: yearReviewSpotlightReviewSchema.nullable(),
});

export const yearReviewPersonaIdSchema = z.enum([
  "time-traveller",
  "completionist",
  "rewatcher",
  "marathoner",
  "curator",
  "critic",
  "romantic",
  "explorer",
  "devotee",
]);

export const yearReviewPersonaSchema = z.object({
  id: yearReviewPersonaIdSchema,
  name: z.string(),
  tagline: z.string(),
  description: z.string(),
  traits: z.array(z.string()),
  score: z.number(),
});

export const yearTotalsSchema = z.object({
  films: z.number(),
  series: z.number(),
  filmLogs: z.number(),
  seriesLogs: z.number(),
  rewatchLogs: z.number(),
  filmMinutes: z.number(),
  episodes: z.number(),
  episodeMinutes: z.number(),
});

export const yearReviewSchema = z.object({
  year: z.number(),
  isPartialYear: z.boolean(),
  depth: yearReviewDepthSchema,
  user: z.object({
    username: z.string(),
    displayName: z.string(),
    avatarUrl: z.string().nullable(),
  }),
  totals: yearTotalsSchema.extend({
    logs: z.number(),
    hoursWatched: z.number(),
    filmHours: z.number(),
    seriesHours: z.number(),
  }),
  previousYear: z.object({ films: z.number(), series: z.number(), hoursWatched: z.number() }).nullable(),
  months: z.array(z.object({ month: z.number(), count: z.number() })),
  busiestMonth: z.object({ month: z.number(), count: z.number() }).nullable(),
  busiestDay: z.object({ day: z.string(), count: z.number() }).nullable(),
  logsPerDay: z.array(z.object({ day: z.string(), count: z.number() })),
  longestStreak: z.object({ days: z.number(), start: z.string(), end: z.string() }).nullable(),
  firstWatch: yearReviewTitleSchema.extend({ watchedDate: z.string() }).nullable(),
  lastWatch: yearReviewTitleSchema.extend({ watchedDate: z.string() }).nullable(),
  topGenres: z.array(z.object({ genre: z.string(), count: z.number() })),
  distinctGenres: z.number(),
  topDirectors: z.array(z.object({ director: z.string(), count: z.number(), slug: z.string().nullable() })),
  directorTitles: z.array(yearReviewTitleSchema),
  distinctDirectors: z.number(),
  decades: z.array(z.object({ decade: z.number(), count: z.number() })),
  viewingAge: z.number().nullable(),
  pre1980Share: z.number().nullable(),
  topRated: z.array(yearReviewTitleSchema.extend({ rating: z.number() })),
  topFilms: z.array(yearReviewRankedTitleSchema),
  topSeries: z.array(yearReviewRankedTitleSchema),
  topFilm: yearReviewSpotlightTitleSchema.nullable(),
  topSeriesSpotlight: yearReviewSpotlightTitleSchema.nullable(),
  mostRewatched: yearReviewTitleSchema.extend({ logCount: z.number() }).nullable(),
  ratings: z.object({
    average: z.number().nullable(),
    ratedLogs: z.number(),
    communityAverage: z.number().nullable(),
  }),
  highRatings: z.number(),
  reviews: z.object({
    count: z.number(),
    mostLiked: z
      .object({
        id: z.string(),
        mediaType: mediaTypeSchema,
        tmdbId: z.number().nullable(),
        mediaTitle: z.string(),
        posterPath: z.string().nullable(),
        likeCount: z.number(),
        containsSpoilers: z.boolean(),
        excerpt: z.string(),
        translationFallback: z.boolean().default(false),
      })
      .nullable(),
  }),
  listsCreated: z.number(),
  newFollowers: z.number(),
  goal: z
    .object({
      targetFilms: z.number().nullable(),
      targetSeries: z.number().nullable(),
      filmsWatched: z.number(),
      seriesWatched: z.number(),
      reached: z.boolean(),
    })
    .nullable(),
  persona: yearReviewPersonaSchema.nullable(),
  posterPaths: z.array(z.string()),
  availableYears: z.array(z.number()),
});

export type YearReviewDepth = z.infer<typeof yearReviewDepthSchema>;
export type YearReviewTitle = z.infer<typeof yearReviewTitleSchema>;
export type YearReviewRankedTitle = z.infer<typeof yearReviewRankedTitleSchema>;
export type YearReviewSpotlightReview = z.infer<typeof yearReviewSpotlightReviewSchema>;
export type YearReviewSpotlightTitle = z.infer<typeof yearReviewSpotlightTitleSchema>;
export type YearReviewPersonaId = z.infer<typeof yearReviewPersonaIdSchema>;
export type YearReviewPersona = z.infer<typeof yearReviewPersonaSchema>;
export type YearTotals = z.infer<typeof yearTotalsSchema>;
export type YearReview = z.infer<typeof yearReviewSchema>;
