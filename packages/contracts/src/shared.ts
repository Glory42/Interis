import { z } from "zod";

// The one source of truth for which media types this app knows about.
// Every other mediaType schema/type in the codebase aliases or derives
// from this - adding a new media type means changing MEDIA_TYPES here,
// and the compiler flags every branch that needs to handle it.
export const MEDIA_TYPES = ["movie", "tv"] as const;
export const mediaTypeSchema = z.enum(MEDIA_TYPES);
export type MediaType = z.infer<typeof mediaTypeSchema>;

// One length for a Review wherever it's written: alone, with a new log or by a log edit.
export const REVIEW_MAX_LENGTH = 10_000;

// A Diary Entry's private note and public tags; the server normalizes tags the same way.
export const DIARY_NOTE_MAX_LENGTH = 1000;
export const DIARY_TAGS_MAX = 10;
export const DIARY_TAG_MAX_LENGTH = 30;
export const diaryNoteInputSchema = z.string().max(DIARY_NOTE_MAX_LENGTH);
export const diaryTagsInputSchema = z.array(z.string().max(DIARY_TAG_MAX_LENGTH)).max(DIARY_TAGS_MAX);

export const successResponseSchema = z.object({ success: z.boolean() });

export const userSummarySchema = z.object({
  id: z.string(),
  username: z.string(),
  displayUsername: z.string().nullable(),
  avatarUrl: z.string().nullable(),
});

export const tmdbSearchFilmSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  poster_path: z.string().nullable(),
  release_date: z.string(),
  overview: z.string(),
});

export const filmGenreSchema = z.object({
  id: z.number().int(),
  name: z.string(),
});

export const favoriteGenreValues = [
  "Action",
  "Adventure",
  "Animation",
  "Comedy",
  "Crime",
  "Documentary",
  "Drama",
  "Family",
  "Fantasy",
  "History",
  "Horror",
  "Music",
  "Mystery",
  "Romance",
  "Science Fiction",
  "Thriller",
  "War",
  "Western",
] as const;

export const favoriteGenreSchema = z.enum(favoriteGenreValues);

export const filmSchema = z
  .object({
    id: z.number().int(),
    tmdbId: z.number().int(),
    title: z.string(),
    originalTitle: z.string().nullable(),
    posterPath: z.string().nullable(),
    backdropPath: z.string().nullable(),
    releaseDate: z.string().nullish(),
    releaseYear: z.number().int().nullable(),
    director: z.string().nullish(),
    runtime: z.number().int().nullable(),
    overview: z.string().nullable(),
    tagline: z.string().nullable(),
    genres: z.array(filmGenreSchema).nullish(),
    cachedAt: z.string(),
  })
  .passthrough();

export const createdDiaryEntrySchema = z
  .object({
    id: z.string(),
    userId: z.string(),
    movieId: z.number().int(),
    watchedDate: z.string(),
    rating: z.number().nullable(),
    rewatch: z.boolean(),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .passthrough();

export const diaryEntrySchema = z
  .object({
    id: z.string(),
    watchedDate: z.string(),
    rating: z.number().nullable(),
    rewatch: z.boolean(),
    movieId: z.number().int(),
    createdAt: z.string(),
    updatedAt: z.string(),
    movieTmdbId: z.number().int(),
    movieTitle: z.string(),
    moviePosterPath: z.string().nullable(),
    movieReleaseYear: z.number().int().nullable(),
    reviewId: z.string().nullable(),
    reviewContent: z.string().nullable(),
    reviewContainsSpoilers: z.boolean().nullable(),
    reviewCreatedAt: z.string().nullable(),
  })
  .passthrough();

export const filmLogSchema = z
  .object({
    diaryEntryId: z.string(),
    watchedDate: z.string(),
    rating: z.number().nullable(),
    rewatch: z.boolean(),
    createdAt: z.string(),
    username: z.string(),
    userDisplayName: z.string(),
    avatarUrl: z.string().nullable(),
    reviewContent: z.string().nullable(),
    reviewContainsSpoilers: z.boolean().nullable(),
    reviewUpdatedAt: z.string().nullable(),
  })
  .passthrough();

const ratingInputSchema = z
  .number()
  .min(0.5)
  .max(10)
  .multipleOf(0.5);

export const createDiaryEntryInputSchema = z.object({
  tmdbId: z.number().int().positive(),
  watchedDate: z.string(),
  rating: ratingInputSchema.optional(),
  rewatch: z.boolean().optional(),
  review: z.string().max(REVIEW_MAX_LENGTH).optional(),
  containsSpoilers: z.boolean().optional(),
  note: diaryNoteInputSchema.optional(),
  tags: diaryTagsInputSchema.optional(),
});

export const diaryReviewSchema = z
  .object({
    id: z.string(),
    content: z.string(),
    containsSpoilers: z.boolean(),
  })
  .nullable();

export const createDiaryEntryResponseSchema = z
  .object({
    entry: createdDiaryEntrySchema,
    movie: filmSchema,
    review: diaryReviewSchema,
  })
  .passthrough();

export const userStatsSchema = z.object({
  movieEntryCount: z.number().int().nonnegative(),
  serialEntryCount: z.number().int().nonnegative().optional(),
  reviewCount: z.number().int().nonnegative(),
  movieCount: z.number().int().nonnegative().optional(),
  listCount: z.number().int().nonnegative().optional(),
  followerCount: z.number().int().nonnegative().optional(),
  followingCount: z.number().int().nonnegative().optional(),
});

export const topPickCategoryIdSchema = z.union([
  z.literal(1),
  z.literal(2),
]);

export const topPickCategoryKeySchema = z.enum([
  "movie",
  "serial",
]);

export const topPickMediaTypeSchema = mediaTypeSchema;

export const topPickItemSchema = z.object({
  slot: z.number().int().min(1).max(4),
  mediaType: topPickMediaTypeSchema,
  mediaSource: z.string(),
  mediaSourceId: z.string(),
  entityId: z.number().int().nullable(),
  tmdbId: z.number().int().nullable(),
  title: z.string().nullable(),
  posterPath: z.string().nullable(),
  releaseYear: z.number().int().nullable(),
});

export const topPickCategorySchema = z.object({
  id: topPickCategoryIdSchema,
  key: topPickCategoryKeySchema,
  supported: z.boolean(),
  items: z.array(topPickItemSchema),
});

export const publicTop4ResponseSchema = z.object({
  categories: z.array(topPickCategorySchema).length(2),
});

export const updateTopPickItemInputSchema = z.object({
  slot: z.number().int().min(1).max(4),
  mediaType: topPickMediaTypeSchema,
  mediaSource: z.string().trim().min(1).max(32),
  mediaSourceId: z.string().trim().min(1).max(128),
  title: z.string().trim().max(200).optional(),
  posterPath: z.string().trim().max(500).nullable().optional(),
  releaseYear: z.number().int().min(1800).max(2200).nullable().optional(),
});

export const updateTopPickCategoryInputSchema = z.object({
  categoryId: topPickCategoryIdSchema,
  items: z.array(updateTopPickItemInputSchema).max(4),
});

export const PROFILE_SOCIAL_PLATFORMS = [
  "website",
  "instagram",
  "x",
  "threads",
  "bluesky",
  "mastodon",
  "facebook",
  "linkedin",
  "tiktok",
  "youtube",
  "twitch",
  "reddit",
  "snapchat",
  "pinterest",
  "tumblr",
  "discord",
  "telegram",
  "whatsapp",
  "letterboxd",
  "imdb",
  "trakt",
  "goodreads",
  "storygraph",
  "lastfm",
  "spotify",
  "soundcloud",
  "bandcamp",
  "vimeo",
  "github",
  "gitlab",
  "stackoverflow",
  "devto",
  "medium",
  "substack",
  "codepen",
  "behance",
  "dribbble",
  "figma",
  "itch",
  "steam",
  "patreon",
  "kofi",
  "buymeacoffee",
  "linktree",
] as const;

export const profileSocialPlatformSchema = z.enum(PROFILE_SOCIAL_PLATFORMS);
export type ProfileSocialPlatform = z.infer<typeof profileSocialPlatformSchema>;

// Hosts accepted for each platform by API validation and web link detection.
// website/mastodon accept any host; empty lists mean "no fixed host".
export const PROFILE_SOCIAL_PLATFORM_HOSTS: Record<
  ProfileSocialPlatform,
  readonly string[]
> = {
  website: [],
  instagram: ["instagram.com"],
  x: ["x.com", "twitter.com"],
  threads: ["threads.com", "threads.net"],
  bluesky: ["bsky.app"],
  mastodon: [],
  facebook: ["facebook.com", "fb.com"],
  linkedin: ["linkedin.com"],
  tiktok: ["tiktok.com"],
  youtube: ["youtube.com"],
  twitch: ["twitch.tv"],
  reddit: ["reddit.com"],
  snapchat: ["snapchat.com"],
  pinterest: ["pinterest.com"],
  tumblr: ["tumblr.com"],
  discord: ["discord.com", "discord.gg", "discordapp.com"],
  telegram: ["t.me", "telegram.me"],
  whatsapp: ["wa.me", "whatsapp.com"],
  letterboxd: ["letterboxd.com"],
  imdb: ["imdb.com"],
  trakt: ["trakt.tv"],
  goodreads: ["goodreads.com"],
  storygraph: ["thestorygraph.com"],
  lastfm: ["last.fm"],
  spotify: ["spotify.com"],
  soundcloud: ["soundcloud.com"],
  bandcamp: ["bandcamp.com"],
  vimeo: ["vimeo.com"],
  github: ["github.com"],
  gitlab: ["gitlab.com"],
  stackoverflow: ["stackoverflow.com"],
  devto: ["dev.to"],
  medium: ["medium.com"],
  substack: ["substack.com"],
  codepen: ["codepen.io"],
  behance: ["behance.net"],
  dribbble: ["dribbble.com"],
  figma: ["figma.com"],
  itch: ["itch.io"],
  steam: ["steamcommunity.com"],
  patreon: ["patreon.com"],
  kofi: ["ko-fi.com"],
  buymeacoffee: ["buymeacoffee.com"],
  linktree: ["linktr.ee"],
};

const profileSocialUrlSchema = z.url({ protocol: /^https?$/ });

export const profileSocialsSchema = z.partialRecord(
  profileSocialPlatformSchema,
  profileSocialUrlSchema,
);

export type ProfileSocials = z.infer<typeof profileSocialsSchema>;

// Input accepts either a handle ("@name" / "name") or a full profile URL;
// the API normalizes both to canonical URLs before storing them.
export const profileSocialsInputSchema = z.partialRecord(
  profileSocialPlatformSchema,
  z.string().trim().max(200),
);

export type ProfileSocialsInput = z.infer<typeof profileSocialsInputSchema>;

export const publicProfileSchema = z
  .object({
    id: z.string(),
    name: z.string().nullish(),
    displayUsername: z.string().nullish(),
    username: z.string(),
    bio: z.string().nullish(),
    location: z.string().nullish(),
    avatarUrl: z.string().nullish(),
    favoriteGenres: z.array(favoriteGenreSchema).nullish(),
    socials: profileSocialsSchema.nullish(),
    themeId: z.string().optional(),
    isAdmin: z.boolean(),
    createdAt: z.string().optional(),
    stats: userStatsSchema.optional(),
  })
  .passthrough();

export const meProfileSchema = z
  .object({
    id: z.string(),
    name: z.string().nullish(),
    email: z.email(),
    username: z.string(),
    bio: z.string().nullish(),
    location: z.string().nullish(),
    avatarUrl: z.string().nullish(),
    favoriteGenres: z.array(favoriteGenreSchema).nullish(),
    socials: profileSocialsSchema.nullish(),
    themeId: z.string().optional(),
    secretThemeUnlocked: z.boolean().default(false),
    isAdmin: z.boolean(),
    createdAt: z.string().optional(),
    hasSecurityQuestion: z.boolean(),
    // null = onboarding still pending.
    onboardingCompletedAt: z.string().nullish(),
  })
  .passthrough();

export const updateProfileInputSchema = z.object({
  bio: z.string().max(300).optional(),
  location: z.string().max(100).optional(),
  avatarUrl: z.url().optional().or(z.literal("")),
  topPicks: z.array(updateTopPickCategoryInputSchema).max(2).optional(),
  favoriteGenres: z.array(favoriteGenreSchema).max(4).optional(),
  socials: profileSocialsInputSchema.optional(),
});

export const profileUpdateResponseSchema = z
  .object({
    userId: z.string(),
    bio: z.string().nullish(),
    location: z.string().nullish(),
    avatarUrl: z.string().nullish(),
    favoriteGenres: z.array(favoriteGenreSchema).nullish(),
    socials: profileSocialsSchema.nullish(),
    isAdmin: z.boolean(),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .passthrough();

export const loginInputSchema = z.object({
  email: z.email(),
  password: z.string().min(8),
});

export const registerInputSchema = z.object({
  username: z.string().min(3).max(20).regex(/^[a-z0-9_]+$/),
  email: z.email(),
  password: z.string().min(8).max(128),
  acceptedTerms: z.literal(true),
});

export type TmdbSearchFilm = z.infer<typeof tmdbSearchFilmSchema>;
export type FavoriteGenre = z.infer<typeof favoriteGenreSchema>;
export type Film = z.infer<typeof filmSchema>;
export type DiaryEntry = z.infer<typeof diaryEntrySchema>;
export type FilmLog = z.infer<typeof filmLogSchema>;
export type CreateDiaryEntryInput = z.infer<typeof createDiaryEntryInputSchema>;
export type CreateDiaryEntryResponse = z.infer<
  typeof createDiaryEntryResponseSchema
>;
export type PublicProfile = z.infer<typeof publicProfileSchema>;
export type MeProfile = z.infer<typeof meProfileSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileInputSchema>;
export type ProfileUpdateResponse = z.infer<typeof profileUpdateResponseSchema>;
export type LoginInput = z.infer<typeof loginInputSchema>;
export type RegisterInput = z.infer<typeof registerInputSchema>;
export type TopPickItem = z.infer<typeof topPickItemSchema>;
export type TopPickCategory = z.infer<typeof topPickCategorySchema>;
export type PublicTop4Response = z.infer<typeof publicTop4ResponseSchema>;
