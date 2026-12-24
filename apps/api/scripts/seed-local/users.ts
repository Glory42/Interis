import { inArray, like, or } from "drizzle-orm";
import { credentials, securityAnswers, user } from "../../src/infrastructure/database/auth.entity";
import { listEntries } from "../../src/modules/lists/lists.entity";
import { profileTopPicks, profiles } from "../../src/modules/users/users.entity";
import { watchGoals } from "../../src/modules/watch-goals/watch-goals.entity";
import {
  ACCOUNTS,
  SEED_EMAIL_DOMAIN,
  SEED_PASSWORD,
  SEED_SECURITY_ANSWER,
  SEED_SECURITY_QUESTION,
  type SeedAccountDefinition,
} from "./accounts-data";
import { atDaysAgo, getFilm, getSeries, stableUuid } from "./context";
import type { SeedContext, SeedDb, SeedUser } from "./types";

// Every seed account lives under this domain or uses its deterministic id;
// deleting them cascades all of their content. Matching ids too means a seed
// account whose email was edited locally is still reset. Non-seed local
// accounts and cached titles are left alone.
export const deleteSeedUsers = async (db: SeedDb): Promise<void> => {
  const deterministicIds = ACCOUNTS.map((account) => stableUuid(`user:${account.key}`));
  const matchesSeed = or(
    like(user.email, `%@${SEED_EMAIL_DOMAIN}`),
    inArray(user.id, deterministicIds),
  );
  const seedIds = (
    await db.select({ id: user.id }).from(user).where(matchesSeed)
  ).map((row) => row.id);
  if (seedIds.length === 0) return;

  // list_entry references both list (cascade) and user (set null). Clear the
  // seed user links first so deleting owners and contributors in one statement
  // doesn't collide on a row that is being cascaded away.
  await db
    .update(listEntries)
    .set({ addedByUserId: null })
    .where(inArray(listEntries.addedByUserId, seedIds));
  await db.delete(user).where(matchesSeed);
};

const seedTopPicks = async (
  ctx: SeedContext,
  account: SeedAccountDefinition,
  userId: string,
): Promise<void> => {
  const rows: (typeof profileTopPicks.$inferInsert)[] = [];
  account.topFilms.slice(0, 4).forEach((filmKey, index) => {
    const film = getFilm(ctx, filmKey);
    rows.push({
      userId,
      categoryId: 1,
      slot: index + 1,
      mediaType: "movie",
      mediaSource: "tmdb",
      mediaSourceId: String(film.tmdbId),
      title: film.title,
      posterPath: film.posterPath,
      releaseYear: film.releaseYear,
      createdAt: atDaysAgo(ctx.now, account.onboardingDaysAgo),
      updatedAt: atDaysAgo(ctx.now, account.onboardingDaysAgo),
    });
  });
  account.topSeries.slice(0, 4).forEach((seriesKey, index) => {
    const series = getSeries(ctx, seriesKey);
    rows.push({
      userId,
      categoryId: 2,
      slot: index + 1,
      mediaType: "tv",
      mediaSource: "tmdb",
      mediaSourceId: String(series.tmdbId),
      title: series.title,
      posterPath: series.posterPath,
      releaseYear: series.firstAirYear,
      createdAt: atDaysAgo(ctx.now, account.onboardingDaysAgo),
      updatedAt: atDaysAgo(ctx.now, account.onboardingDaysAgo),
    });
  });
  if (rows.length > 0) {
    await ctx.db.insert(profileTopPicks).values(rows);
  }
};

const seedGoals = async (
  ctx: SeedContext,
  account: SeedAccountDefinition,
  userId: string,
): Promise<void> => {
  if (account.goals.length === 0) return;
  const currentYear = ctx.now.getUTCFullYear();
  await ctx.db.insert(watchGoals).values(
    account.goals.map((goal) => {
      const year = currentYear + goal.yearOffset;
      return {
        id: stableUuid(`goal:${account.key}:${year}`),
        userId,
        year,
        targetFilms: goal.targetFilms ?? null,
        targetSeries: goal.targetSeries ?? null,
        createdAt: atDaysAgo(ctx.now, Math.min(account.joinedDaysAgo, 30)),
        updatedAt: atDaysAgo(ctx.now, 2),
      };
    }),
  );
};

export const seedUsers = async (ctx: SeedContext): Promise<void> => {
  const passwordHash = await Bun.password.hash(SEED_PASSWORD, { algorithm: "argon2id" });
  const securityAnswerHash = await Bun.password.hash(SEED_SECURITY_ANSWER, {
    algorithm: "argon2id",
  });

  for (const account of ACCOUNTS) {
    const userId = stableUuid(`user:${account.key}`);
    const joinedAt = atDaysAgo(ctx.now, account.joinedDaysAgo);
    const onboardingAt = atDaysAgo(ctx.now, account.onboardingDaysAgo);

    await ctx.db.insert(user).values({
      id: userId,
      name: account.name,
      email: account.email,
      username: account.username,
      displayUsername: account.displayUsername,
      createdAt: joinedAt,
      updatedAt: joinedAt,
    });

    await ctx.db.insert(profiles).values({
      userId,
      bio: account.bio,
      location: account.location,
      avatarUrl: null,
      favoriteGenres: account.favoriteGenres,
      socials: account.socials,
      themeId: account.themeId,
      secretThemeUnlocked: account.secretThemeUnlocked ?? false,
      isAdmin: account.isAdmin ?? false,
      onboardingCompletedAt: onboardingAt,
      createdAt: joinedAt,
      updatedAt: onboardingAt,
    });

    await ctx.db.insert(credentials).values({
      id: stableUuid(`credential:${account.key}`),
      userId,
      type: "password",
      passwordHash,
      createdAt: joinedAt,
      updatedAt: onboardingAt,
    });

    // Set up front so signed-in seeded accounts skip the first-login
    // setup-security-question redirect and can test recovery.
    await ctx.db.insert(securityAnswers).values({
      userId,
      question: SEED_SECURITY_QUESTION,
      answerHash: securityAnswerHash,
      createdAt: joinedAt,
      updatedAt: onboardingAt,
    });

    await seedTopPicks(ctx, account, userId);
    await seedGoals(ctx, account, userId);

    const seeded: SeedUser = {
      key: account.key,
      id: userId,
      username: account.username,
      displayUsername: account.displayUsername,
      email: account.email,
      name: account.name,
      createdAt: joinedAt,
    };
    ctx.users.set(account.key, seeded);
  }
};
