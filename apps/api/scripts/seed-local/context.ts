import { createHash, randomUUID } from "node:crypto";
import {
  activities,
  notifications,
} from "../../src/infrastructure/database/entities";
import { ACCOUNTS, type UserKey } from "./accounts-data";
import type { FilmKey } from "./catalog-films-data";
import type { SeriesKey } from "./catalog-series-data";
import type {
  CatalogFilm,
  CatalogSeries,
  SeedActivityType,
  SeedContext,
  SeedDb,
  SeedUser,
} from "./types";

export const DAY_MS = 86_400_000;
export const HOUR_MS = 3_600_000;

const UUID_HEX = "0123456789abcdef";

// Deterministic UUID so a re-seeded local database keeps stable links.
export const stableUuid = (key: string): string => {
  const bytes = createHash("sha256").update(`interis-seed:${key}`).digest().subarray(0, 16);
  bytes[6] = ((bytes[6] ?? 0) & 0x0f) | 0x40;
  bytes[8] = ((bytes[8] ?? 0) & 0x3f) | 0x80;
  const hex = [...bytes]
    .map((byte) => (UUID_HEX[(byte >> 4) & 0xf] ?? "0") + (UUID_HEX[byte & 0xf] ?? "0"))
    .join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
};

export const atDaysAgo = (now: Date, daysAgo: number, minutesAgo = 0): Date =>
  new Date(now.getTime() - daysAgo * DAY_MS - minutesAgo * 60_000);

export const after = (now: Date, date: Date, hours: number): Date =>
  new Date(Math.min(now.getTime() - 60_000, date.getTime() + hours * HOUR_MS));

export const dayKeyOf = (date: Date): string => date.toISOString().slice(0, 10);

export const excerptOf = (content: string, maxLength = 120): string =>
  content.slice(0, maxLength);

export const getFilm = (ctx: SeedContext, key: FilmKey): CatalogFilm => {
  const film = ctx.catalog.films.get(key);
  if (!film) {
    throw new Error(`Seed catalog is missing film "${key}"`);
  }
  return film;
};

export const getSeries = (ctx: SeedContext, key: SeriesKey): CatalogSeries => {
  const series = ctx.catalog.series.get(key);
  if (!series) {
    throw new Error(`Seed catalog is missing series "${key}"`);
  }
  return series;
};

export const getUser = (ctx: SeedContext, key: UserKey): SeedUser => {
  const account = ctx.users.get(key);
  if (!account) {
    throw new Error(`Seed users are missing "${key}"`);
  }
  return account;
};

export const createContext = (
  db: SeedDb,
  now: Date,
  catalog: SeedContext["catalog"],
): SeedContext => ({
  db,
  now,
  catalog,
  users: new Map<UserKey, SeedUser>(),
  refs: { reviews: [], posts: [], lists: [], activities: [] },
});

export const recordActivity = async (
  ctx: SeedContext,
  input: {
    key: string;
    userKey: UserKey;
    type: SeedActivityType;
    entityId: string;
    metadata: Record<string, unknown>;
    createdAt: Date;
  },
): Promise<void> => {
  const user = getUser(ctx, input.userKey);
  const id = stableUuid(`activity:${input.key}`);
  await ctx.db.insert(activities).values({
    id,
    userId: user.id,
    type: input.type,
    entityId: input.entityId,
    metadata: JSON.stringify(input.metadata),
    createdAt: input.createdAt,
  });
  ctx.refs.activities.push({
    id,
    userKey: input.userKey,
    userId: user.id,
    type: input.type,
    createdAt: input.createdAt,
  });
};

export const notify = async (
  ctx: SeedContext,
  input: {
    recipientKey: UserKey;
    actorKey: UserKey;
    type: typeof notifications.$inferInsert["type"];
    entityId: string;
    metadata?: Record<string, unknown>;
    createdAt: Date;
    isRead?: boolean;
  },
): Promise<void> => {
  if (input.recipientKey === input.actorKey) {
    return;
  }
  await ctx.db.insert(notifications).values({
    id: randomUUID(),
    recipientId: getUser(ctx, input.recipientKey).id,
    actorId: getUser(ctx, input.actorKey).id,
    type: input.type,
    entityId: input.entityId,
    metadata: input.metadata ? JSON.stringify(input.metadata) : null,
    isRead: input.isRead ?? false,
    createdAt: input.createdAt,
  });
};

export const allOtherUsers = (userKey: UserKey): UserKey[] =>
  ACCOUNTS.map((account) => account.key).filter((key) => key !== userKey);
