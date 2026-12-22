import {
  recapCardStats,
  recapHighlight,
  type ShareCardKind,
} from "@interis/core";
import {
  renderListCard,
  renderMediaCard,
  renderProfileCard,
  renderRecapCard,
  renderRecapStoryCard,
  renderReviewCard,
  type ShareCard,
} from "../../../infrastructure/share-cards";
import { tmdbImageUrl } from "../../../infrastructure/tmdb/tmdb-images.helper";
import { shareRecapParamsSchema, shareTmdbIdSchema } from "../dto/public-share.dto";
import { recapVersion } from "../helpers/recap-share.helper";
import { PublicShareReadService } from "./public-share-read.service";

export type ShareCardRender = { card: ShareCard; version: string | null };

export type ShareCardDefinition = {
  kind: ShareCardKind;
  // Express route relative to /og, without the .jpg suffix.
  route: string;
  hasLegacyPng: boolean;
  idFromParams: (params: Record<string, string>) => string;
  isValidId: (id: string) => boolean;
  render: (id: string) => Promise<ShareCardRender | null>;
};

export const SHARE_CARD_CACHE_POLICY = {
  ttlMs: 10 * 60 * 1000,
  // Cards are ~80–130 KB each as JPEG.
  maxEntries: 120,
  renderTimeoutMs: 8_000,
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
    render: async (id) => {
      const review = await PublicShareReadService.getReview(id);
      if (!review) return null;
      const card = await renderReviewCard({
        ...review,
        posterUrl: tmdbImageUrl(review.posterPath, "w342"),
        backdropUrl: tmdbImageUrl(review.backdropPath, "w780"),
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
    render: async (id) => {
      const list = await PublicShareReadService.getList(id);
      if (!list) return null;
      const card = await renderListCard({ ...list, posterUrls: cardPosterUrls(list.posterPaths) });
      return { card, version: list.version };
    },
  },
  profile: {
    kind: "profile",
    route: "profile/:id",
    hasLegacyPng: true,
    idFromParams: singleIdFromParams,
    isValidId: validSingleId,
    render: async (id) => {
      const profile = await PublicShareReadService.getProfile(id);
      if (!profile) return null;
      const card = await renderProfileCard({
        ...profile,
        stats: [
          { label: "Film logs", value: profile.filmLogCount },
          { label: "TV logs", value: profile.seriesLogCount },
          { label: "Reviews", value: profile.reviewCount },
          { label: "Followers", value: profile.followerCount },
        ],
        favoritePosterUrls: cardPosterUrls(profile.favoritePosterPaths),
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
    render: async (id) => {
      const media = await PublicShareReadService.getFilm(Number(id), { withRating: true });
      if (!media) return null;
      const card = await renderMediaCard({
        ...media,
        posterUrl: tmdbImageUrl(media.posterPath, "w342"),
        backdropUrl: tmdbImageUrl(media.backdropPath, "w780"),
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
    render: async (id) => {
      const media = await PublicShareReadService.getSeries(Number(id), { withRating: true });
      if (!media) return null;
      const card = await renderMediaCard({
        ...media,
        posterUrl: tmdbImageUrl(media.posterPath, "w342"),
        backdropUrl: tmdbImageUrl(media.backdropPath, "w780"),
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
    render: async (id) => {
      const [username, year] = splitRecapId(id);
      const recap = await PublicShareReadService.getYearReview(username, year);
      if (!recap) return null;
      const card = await renderRecapCard({
        ...recap.user,
        year: recap.year,
        isPartialYear: recap.isPartialYear,
        stats: recapCardStats(recap),
        highlight: recapHighlight(recap),
        posterUrls: cardPosterUrls(recap.posterPaths),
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
    render: async (id) => {
      const [username, year] = splitRecapId(id);
      const recap = await PublicShareReadService.getYearReview(username, year);
      if (!recap?.persona) return null;
      const card = await renderRecapStoryCard({
        displayName: recap.user.displayName,
        username: recap.user.username,
        year: recap.year,
        isPartialYear: recap.isPartialYear,
        persona: recap.persona,
        totals: {
          films: recap.totals.films,
          series: recap.totals.series,
          episodes: recap.totals.episodes,
          hours: recap.totals.hoursWatched,
        },
        avatarUrl: recap.user.avatarUrl,
        backdropUrl: tmdbImageUrl(recap.topFilm?.backdropPath, "w1280"),
        topFilmTitle: recap.topFilm?.title ?? null,
        posterUrls: cardPosterUrls(recap.posterPaths),
      });
      return { card, version: recapVersion(recap) };
    },
  },
} satisfies Record<ShareCardKind, ShareCardDefinition>;

export const getShareCardDefinition = (kind: ShareCardKind): ShareCardDefinition =>
  SHARE_CARD_DEFINITIONS[kind];
