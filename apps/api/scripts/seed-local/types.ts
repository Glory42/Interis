import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type * as schema from "../../src/infrastructure/database/entities";
import type { UserKey } from "./accounts-data";
import type { FilmKey, SeedFilmDefinition } from "./catalog-films-data";
import type { SeedSeriesDefinition, SeriesKey } from "./catalog-series-data";

export type SeedDb = NodePgDatabase<typeof schema>;

export type CatalogFilm = SeedFilmDefinition & { id: number };

export type CatalogSeries = SeedSeriesDefinition & {
  id: number;
  numberOfSeasons: number;
  numberOfEpisodes: number;
};

export type SeedCatalog = {
  films: Map<FilmKey, CatalogFilm>;
  series: Map<SeriesKey, CatalogSeries>;
};

export type SeedUser = {
  key: UserKey;
  id: string;
  username: string;
  displayUsername: string;
  email: string;
  name: string;
  createdAt: Date;
};

export type SeedActivityType = typeof schema.activities.$inferInsert["type"];

export type SeedReviewMediaType = "movie" | "tv" | "tv_season" | "tv_episode";

export type SeedReviewRef = {
  id: string;
  userKey: UserKey;
  userId: string;
  mediaType: SeedReviewMediaType;
  tmdbId: number;
  title: string;
  posterPath: string | null;
  releaseYear: number | null;
  content: string;
  containsSpoilers: boolean;
  createdAt: Date;
};

export type SeedPostRef = {
  id: string;
  userKey: UserKey;
  userId: string;
  content: string;
  createdAt: Date;
};

export type SeedListRef = {
  id: string;
  userKey: UserKey;
  userId: string;
  title: string;
  createdAt: Date;
};

export type SeedActivityRef = {
  id: string;
  userKey: UserKey;
  userId: string;
  type: SeedActivityType;
  createdAt: Date;
};

export type SeedRefs = {
  reviews: SeedReviewRef[];
  posts: SeedPostRef[];
  lists: SeedListRef[];
  activities: SeedActivityRef[];
};

export type SeedContext = {
  db: SeedDb;
  now: Date;
  catalog: SeedCatalog;
  users: Map<UserKey, SeedUser>;
  refs: SeedRefs;
};
