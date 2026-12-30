import type { Locale } from "@interis/contracts";
import {
  recapCardStatsForLocale,
  recapHighlightForLocale,
  type ShareCardKind,
} from "@interis/core";
import {
  renderListCard,
  renderMediaCard,
  renderProfileCard,
  renderRecapCard,
  renderRecapStoryCard,
  renderReviewCard,
  shareCardCopy,
  type ShareCard,
} from "../../../infrastructure/share-cards";
import { tmdbImageUrl } from "../../../infrastructure/tmdb/tmdb-images.helper";
import { shareRecapParamsSchema, shareTmdbIdSchema } from "../dto/public-share.dto";
import { recapVersion } from "../helpers/recap-share.helper";
import { localizedRecapPersona } from "../helpers/recap-persona-card.helper";
import { PublicShareReadService } from "./public-share-read.service";

export type ShareCardRender = { card: ShareCard; version: string | null };

export type ShareCardDefinition = {
  kind: ShareCardKind;
  // Express route relative to /og, without the .jpg suffix.
  route: string;
  hasLegacyPng: boolean;
  idFromParams: (params: Record<string, string>) => string;
  isValidId: (id: string) => boolean;
  render: (id: string, locale: Locale, theme?: string) => Promise<ShareCardRender | null>;
};

export const SHARE_CARD_CACHE_POLICY = {
  ttlMs: 10 * 60 * 1000,
  // Cards are ~80–130 KB each as JPEG.
  maxEntries: 120,
  // 1080×1920 story cards still take several seconds on Render's shared CPU.
  renderTimeoutMs: 20_000,
};

const validSingleId = (id: string) => id.length > 0 && id.length <= 64;
const singleIdFromParams = (params: Record<string, string>) => params.id ?? "";
const idFromRecapParams = (params: Record<string, string>) =>
  `${params.username ?? ""}/${params.year ?? ""}`;

const validRecapId = (id: string) => {
  const [username, year] = id.split("/");
  return shareRecapParamsSchema.safeParse({ username, year }).success;
};

const validTmdbId = (id: string) => shareTmdbIdSchema.safeParse(id).success;

const splitRecapId = (id: string): [string, number] => {
  const [username = "", year = ""] = id.split("/");
  return [username, Number(year)];
};

const cardPosterUrls = (paths: readonly string[]) =>
  paths.map((path) => tmdbImageUrl(path, "w342")).filter((url): url is string => url !== null);

export const SHARE_CARD_DEFINITIONS = {
  review: {
    kind: "review",
    route: "review/:id",
    hasLegacyPng: true,
    idFromParams: singleIdFromParams,
    isValidId: validSingleId,
    render: async (id, locale) => {
      const review = await PublicShareReadService.getReview(id, locale);
      if (!review) return null;
      const card = await renderReviewCard({
        ...review,
        posterUrl: tmdbImageUrl(review.posterPath, "w342"),
        backdropUrl: tmdbImageUrl(review.backdropPath, "w780"),
        locale,
      });
      return { card, version: review.version };
    },
  },
  list: {
    kind: "list",
    route: "list/:id",
    hasLegacyPng: true,
    idFromParams: singleIdFromParams,
    isValidId: validSingleId,
    render: async (id, locale) => {
      const list = await PublicShareReadService.getList(id);
      if (!list) return null;
      const card = await renderListCard({
        ...list,
        posterUrls: cardPosterUrls(list.posterPaths),
        locale,
      });
      return { card, version: list.version };
    },
  },
  profile: {
    kind: "profile",
    route: "profile/:id",
    hasLegacyPng: true,
    idFromParams: singleIdFromParams,
    isValidId: validSingleId,
    render: async (id, locale) => {
      const profile = await PublicShareReadService.getProfile(id);
      if (!profile) return null;
      const copy = shareCardCopy(locale);
      const card = await renderProfileCard({
        ...profile,
        stats: [
          { label: copy.profileStats.filmLogs, value: profile.filmLogCount },
          { label: copy.profileStats.tvLogs, value: profile.seriesLogCount },
          { label: copy.profileStats.reviews, value: profile.reviewCount },
          { label: copy.profileStats.followers, value: profile.followerCount },
        ],
        favoritePosterUrls: cardPosterUrls(profile.favoritePosterPaths),
        locale,
      });
      return { card, version: null };
    },
  },
  movie: {
    kind: "movie",
    route: "movie/:id",
    hasLegacyPng: true,
    idFromParams: singleIdFromParams,
    isValidId: validTmdbId,
    render: async (id, locale) => {
      const media = await PublicShareReadService.getFilm(Number(id), { withRating: true, locale });
      if (!media) return null;
      const copy = shareCardCopy(locale);
      const card = await renderMediaCard({
        ...media,
        credit: media.credit ? copy.creditFilm(media.credit) : null,
        posterUrl: tmdbImageUrl(media.posterPath, "w342"),
        backdropUrl: tmdbImageUrl(media.backdropPath, "w780"),
        locale,
      });
      return { card, version: null };
    },
  },
  serial: {
    kind: "serial",
    route: "serial/:id",
    hasLegacyPng: true,
    idFromParams: singleIdFromParams,
    isValidId: validTmdbId,
    render: async (id, locale) => {
      const media = await PublicShareReadService.getSeries(Number(id), { withRating: true, locale });
      if (!media) return null;
      const copy = shareCardCopy(locale);
      const card = await renderMediaCard({
        ...media,
        credit: media.credit ? copy.creditSeries(media.credit) : null,
        posterUrl: tmdbImageUrl(media.posterPath, "w342"),
        backdropUrl: tmdbImageUrl(media.backdropPath, "w780"),
        locale,
      });
      return { card, version: null };
    },
  },
  recap: {
    kind: "recap",
    route: "recap/:username/:year",
    hasLegacyPng: false,
    idFromParams: idFromRecapParams,
    isValidId: validRecapId,
    render: async (id, locale) => {
      const [username, year] = splitRecapId(id);
      const recap = await PublicShareReadService.getInterisWrap(username, year, locale);
      if (!recap) return null;
      const card = await renderRecapCard({
        ...recap.user,
        year: recap.year,
        isPartialYear: recap.isPartialYear,
        stats: recapCardStatsForLocale(recap, locale),
        highlight: recapHighlightForLocale(recap, locale),
        posterUrls: cardPosterUrls(recap.posterPaths),
        locale,
      });
      return { card, version: recapVersion(recap) };
    },
  },
  "recap-story": {
    kind: "recap-story",
    route: "recap-story/:username/:year",
    hasLegacyPng: false,
    idFromParams: idFromRecapParams,
    isValidId: validRecapId,
    render: async (id, locale, theme) => {
      const [username, year] = splitRecapId(id);
      const recap = await PublicShareReadService.getInterisWrap(username, year, locale);
      if (!recap) return null;
      const copy = shareCardCopy(locale);
      const fallbackPersona =
        recap.depth === "empty"
          ? {
              name: copy.storyQuietYearName,
              tagline: copy.storyQuietYearTagline,
              description: copy.storyQuietYearDescription,
              traits: [],
            }
          : {
              name: copy.storyShortFilmName,
              tagline: copy.storyShortFilmTagline,
              description: copy.storyShortFilmDescription,
              traits: [],
            };
      const persona = recap.persona
        ? (localizedRecapPersona(recap, locale) ?? recap.persona)
        : fallbackPersona;
      const card = await renderRecapStoryCard({
        displayName: recap.user.displayName,
        username: recap.user.username,
        year: recap.year,
        isPartialYear: recap.isPartialYear,
        personaId: recap.persona?.id,
        cardTheme: theme,
        persona,
        totals: {
          films: recap.totals.films,
          series: recap.totals.series,
          episodes: recap.totals.episodes,
          hours: recap.totals.hoursWatched,
        },
        avatarUrl: recap.user.avatarUrl,
        topFilmTitle: recap.topFilm?.title ?? null,
        posterUrls: cardPosterUrls(recap.posterPaths),
        locale,
      });
      return { card, version: recapVersion(recap) };
    },
  },
} satisfies Record<ShareCardKind, ShareCardDefinition>;

export const getShareCardDefinition = (kind: ShareCardKind): ShareCardDefinition =>
  SHARE_CARD_DEFINITIONS[kind];
