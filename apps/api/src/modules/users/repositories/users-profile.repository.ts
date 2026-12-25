import { asc, eq, ilike, sql } from "drizzle-orm";
import { db } from "../../../infrastructure/database/db";
import { securityAnswers, user } from "../../../infrastructure/database/auth.entity";
import { profiles } from "../users.entity";
import type { ProfileSocials } from "@interis/contracts";
import type { UpdateProfileDto } from "../dto/users.dto";
import {
  DEFAULT_THEME_ID,
  SECRET_THEME_IDS,
  isSecretThemeId,
  type ThemeId,
} from "../constants/theme.constants";
import { UsersTopPicksRepository } from "./users-top-picks.repository";

const profileSelect = {
  id: user.id,
  name: user.name,
  email: user.email,
  username: user.username,
  displayUsername: user.displayUsername,
  bio: profiles.bio,
  location: profiles.location,
  avatarUrl: profiles.avatarUrl,
  favoriteGenres: profiles.favoriteGenres,
  socials: profiles.socials,
  locale: profiles.locale,
  themeId: profiles.themeId,
  isAdmin: profiles.isAdmin,
  createdAt: profiles.createdAt,
} as const;

// until: when the suspension ends (null = until lifted); by: the admin's user id.
export type SuspensionOptions = { until?: Date | null; by?: string | null };

export class UsersProfileRepository {
  static async findUserIdByUsername(username: string): Promise<string | null> {
    const [row] = await db
      .select({ id: user.id })
      .from(user)
      .where(eq(user.username, username))
      .limit(1);

    return row?.id ?? null;
  }

  static async findProfileByUsername(username: string) {
    const [result] = await db
      .select(profileSelect)
      .from(profiles)
      .innerJoin(user, eq(profiles.userId, user.id))
      .where(eq(user.username, username))
      .limit(1);

    return result ?? null;
  }

  // Self-view only — `hasSecurityQuestion` has no reason to be visible on
  // other users' public profiles, so it stays out of `profileSelect`.
  static async findSocialsByUserId(userId: string): Promise<ProfileSocials | null> {
    const [row] = await db
      .select({ socials: profiles.socials })
      .from(profiles)
      .where(eq(profiles.userId, userId))
      .limit(1);

    return row?.socials ?? null;
  }

  static async findProfileById(userId: string) {
    const [result] = await db
      .select({
        ...profileSelect,
        secretThemeUnlocked: profiles.secretThemeUnlocked,
        hasSecurityQuestion: sql<boolean>`exists (select 1 from ${securityAnswers} where ${securityAnswers.userId} = ${profiles.userId})`,
        onboardingCompletedAt: profiles.onboardingCompletedAt,
      })
      .from(profiles)
      .innerJoin(user, eq(profiles.userId, user.id))
      .where(eq(profiles.userId, userId))
      .limit(1);

    return result ?? null;
  }

  static async searchProfilesByUsername(query: string, limit: number) {
    const normalizedQuery = query.trim().toLowerCase();
    if (normalizedQuery.length === 0) {
      return [];
    }

    const containsPattern = `%${normalizedQuery}%`;
    const prefixPattern = `${normalizedQuery}%`;

    return db
      .select({
        id: user.id,
        username: user.username,
        displayUsername: user.displayUsername,
        avatarUrl: profiles.avatarUrl,
      })
      .from(user)
      .leftJoin(profiles, eq(user.id, profiles.userId))
      .where(ilike(user.username, containsPattern))
      .orderBy(
        sql<number>`case
          when lower(${user.username}) = ${normalizedQuery} then 0
          when lower(${user.username}) like ${prefixPattern} then 1
          else 2
        end`,
        asc(user.username),
      )
      .limit(limit);
  }

  static async updateProfile(userId: string, input: UpdateProfileDto) {
    const normalizedTopPicks =
      input.topPicks !== undefined
        ? UsersTopPicksRepository.normalizeTopPickCategories(input.topPicks)
        : null;

    if (normalizedTopPicks !== null) {
      await UsersTopPicksRepository.replaceTopPicksForCategories(userId, normalizedTopPicks);
    }

    const profileUpdatePayload: {
      bio?: string;
      location?: string;
      avatarUrl?: string;
      favoriteGenres?: string[];
      socials?: ProfileSocials;
    } = {
      ...(input.bio !== undefined && { bio: input.bio }),
      ...(input.location !== undefined && { location: input.location }),
      ...(input.avatarUrl !== undefined && { avatarUrl: input.avatarUrl }),
      ...(input.favoriteGenres !== undefined && {
        favoriteGenres: input.favoriteGenres,
      }),
      ...(input.socials !== undefined && { socials: input.socials }),
    };

    const hasProfilePatch = Object.keys(profileUpdatePayload).length > 0;

    if (hasProfilePatch) {
      const [updated] = await db
        .update(profiles)
        .set(profileUpdatePayload)
        .where(eq(profiles.userId, userId))
        .returning();

      return updated ?? null;
    }

    const [existing] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.userId, userId))
      .limit(1);

    return existing ?? null;
  }

  static async updateLocale(userId: string, locale: string) {
    const [updated] = await db
      .update(profiles)
      .set({ locale })
      .where(eq(profiles.userId, userId))
      .returning({ locale: profiles.locale });

    return updated ?? null;
  }

  static async updateTheme(userId: string, themeId: ThemeId) {
    const patch: { themeId: ThemeId; secretThemeUnlocked?: boolean } = { themeId };
    // Choosing a secret theme is also an unlock, so the choice survives later theme switches.
    if (isSecretThemeId(themeId)) {
      patch.secretThemeUnlocked = true;
    }

    const [updated] = await db
      .update(profiles)
      .set(patch)
      .where(eq(profiles.userId, userId))
      .returning({ themeId: profiles.themeId });

    return updated ?? null;
  }

  static async setSecretThemeUnlocked(userId: string, enabled: boolean) {
    const secretIds = sql.join(
      SECRET_THEME_IDS.map((themeId) => sql`${themeId}`),
      sql`, `,
    );
    const [updated] = await db
      .update(profiles)
      .set(
        enabled
          ? { secretThemeUnlocked: true }
          : {
              secretThemeUnlocked: false,
              // Turning the secret theme off also moves the account off it.
              themeId: sql<string>`case when ${profiles.themeId} in (${secretIds}) then ${DEFAULT_THEME_ID} else ${profiles.themeId} end`,
            },
      )
      .where(eq(profiles.userId, userId))
      .returning({
        themeId: profiles.themeId,
        secretThemeUnlocked: profiles.secretThemeUnlocked,
      });

    return updated ?? null;
  }

  static async setAdminStatus(userId: string, isAdmin: boolean) {
    const [updated] = await db
      .update(profiles)
      .set({ isAdmin })
      .where(eq(profiles.userId, userId))
      .returning({ userId: profiles.userId, isAdmin: profiles.isAdmin });

    return updated ?? null;
  }

  static async setSuspended(userId: string, isSuspended: boolean, reason?: string, options: SuspensionOptions = {}) {
    const [updated] = await db
      .update(profiles)
      .set({
        isSuspended,
        suspendedAt: isSuspended ? new Date() : null,
        suspendedReason: isSuspended ? (reason ?? null) : null,
        suspendedUntil: isSuspended ? (options.until ?? null) : null,
        suspendedBy: isSuspended ? (options.by ?? null) : null,
      })
      .where(eq(profiles.userId, userId))
      .returning({ userId: profiles.userId, isSuspended: profiles.isSuspended });

    return updated ?? null;
  }
}
