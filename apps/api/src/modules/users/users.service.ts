import { DEFAULT_LOCALE, type Locale } from "@interis/contracts";
import type { SuspensionOptions } from "./repositories/users-profile.repository";
import { normalizeThemeId, type ThemeId } from "./constants/theme.constants";
import type { UpdateProfileDto } from "./dto/users.dto";
import { buildUpdatedSocials } from "./helpers/social-links.helper";
import { dedupeRecentPosters } from "./helpers/users-summary.helper";
import { UsersProfileRepository } from "./repositories/users-profile.repository";
import { UsersReviewsRepository } from "./repositories/users-reviews.repository";
import { UsersStatsRepository } from "./repositories/users-stats.repository";
import { WatchGoalsService } from "../watch-goals/watch-goals.service";
import {
  ProfileTabsService,
  type ProfileTab,
  type ProfileTabReadOptions,
} from "./services/profile-tabs.service";
import { UsersStatsCacheService } from "./services/users-stats-cache.service";
import { MediaTranslationService } from "../media/services/media-translation.service";
import {
  loadMediaOverlays,
  localizeTitleValue,
} from "../media/helpers/media-nested-localization.helper";
import { applyTitleTranslation } from "../media/helpers/media-translation.helper";

const withNormalizedTheme = <T extends { themeId: string }>(row: T | null) =>
  row ? { ...row, themeId: normalizeThemeId(row.themeId) } : null;

export class UsersService {
  static async readProfileTab<T extends ProfileTab>(
    username: string,
    tab: T,
    query: Record<string, unknown>,
    options?: ProfileTabReadOptions,
  ) {
    return ProfileTabsService.read(username, tab, query, options);
  }

  static async getNetworkStats() {
    return UsersStatsCacheService.networkStats();
  }

  static async searchUsers(query: string, limit = 8) {
    return UsersProfileRepository.searchProfilesByUsername(query, limit);
  }

  static async findUserIdByUsername(username: string) {
    return UsersProfileRepository.findUserIdByUsername(username);
  }

  static async findByUsername(username: string) {
    return withNormalizedTheme(await UsersProfileRepository.findProfileByUsername(username));
  }

  static async findById(userId: string) {
    return withNormalizedTheme(await UsersProfileRepository.findProfileById(userId));
  }

  static async getPublicProfileWithStats(username: string, viewerUserId: string | null = null) {
    const profile = await UsersService.findByUsername(username);
    if (!profile) {
      return null;
    }

    const stats = await UsersStatsCacheService.statsCounts(profile.id, viewerUserId);
    const { email: _email, locale: _locale, ...publicProfile } = profile;
    return { ...publicProfile, stats };
  }

  static async updateProfile(userId: string, input: UpdateProfileDto) {
    if (input.socials === undefined) {
      return UsersProfileRepository.updateProfile(userId, input);
    }

    const existing = await UsersProfileRepository.findSocialsByUserId(userId);
    const socials = buildUpdatedSocials(existing ?? {}, input.socials);
    return UsersProfileRepository.updateProfile(userId, { ...input, socials });
  }

  static async updateTheme(userId: string, themeId: ThemeId) {
    const updated = await UsersProfileRepository.updateTheme(userId, themeId);
    return updated ? { themeId: normalizeThemeId(updated.themeId) } : null;
  }

  static async updateLocale(userId: string, locale: Locale) {
    return UsersProfileRepository.updateLocale(userId, locale);
  }

  static async setSecretThemeUnlocked(userId: string, enabled: boolean) {
    const updated = await UsersProfileRepository.setSecretThemeUnlocked(userId, enabled);
    return updated ? { ...updated, themeId: normalizeThemeId(updated.themeId) } : null;
  }

  static async setAdminStatus(userId: string, isAdmin: boolean) {
    return UsersProfileRepository.setAdminStatus(userId, isAdmin);
  }

  static async setSuspended(userId: string, isSuspended: boolean, reason?: string, options?: SuspensionOptions) {
    return UsersProfileRepository.setSuspended(userId, isSuspended, reason, options);
  }

  static async getReviewDetailByUsername(
    username: string,
    reviewId: string,
    viewerUserId?: string | null,
    locale: Locale = DEFAULT_LOCALE,
  ) {
    const review = await UsersReviewsRepository.getReviewDetailByUsername(
      username,
      reviewId,
      viewerUserId,
    );
    if (!review) {
      return review;
    }

    const mediaType = review.mediaType === "movie" ? "movie" : "tv";
    const titleMatch = /^(.*?)( · (?:S\d+E\d+|Season \d+))$/.exec(review.media.title);
    const baseTitle = titleMatch?.[1] ?? review.media.title;
    const suffix = titleMatch?.[2] ?? "";
    const [overlays, genres] = await Promise.all([
      loadMediaOverlays(locale, [
        { mediaType, tmdbId: review.media.tmdbId },
      ]),
      MediaTranslationService.getLocalizedGenres(
        mediaType,
        locale,
        review.media.genres ?? [],
      ),
    ]);
    const localized = localizeTitleValue({
      locale,
      overlays,
      mediaType,
      tmdbId: review.media.tmdbId,
      title: baseTitle,
    });
    return {
      ...review,
      media: {
        ...review.media,
        title: `${localized.title ?? baseTitle}${suffix}`,
        genres,
        translationFallback: localized.translationFallback,
      },
    };
  }

  static async getStats(userId: string) {
    return UsersStatsRepository.getStatsCounts(userId);
  }

  static async getDetailedStats(userId: string, viewerUserId: string | null = null) {
    const { minutesWatched, ...stats } = await UsersStatsCacheService.detailedStats(userId, viewerUserId);
    const ratedLogCount = stats.ratingDistribution.reduce((sum, row) => sum + row.count, 0);
    const ratingTotal = stats.ratingDistribution.reduce(
      (sum, row) => sum + row.rating * row.count,
      0,
    );

    return {
      ...stats,
      averageRating: ratedLogCount > 0 ? Math.round((ratingTotal / ratedLogCount) * 100) / 100 : null,
      ratedLogCount,
      hoursWatched: Math.round((minutesWatched / 60) * 10) / 10,
    };
  }

  static async getMeSummary(
    userId: string,
    timeZone = "UTC",
    locale: Locale = DEFAULT_LOCALE,
  ) {
    // "Your week" on the feed: the last seven days, today included.
    const weekStart = new Date(Date.now() - 6 * 86_400_000);
    const [profile, summaryData, week, goal] = await Promise.all([
      UsersService.findById(userId),
      UsersStatsRepository.getMeSummaryData(userId),
      UsersStatsRepository.getWeekSummary(userId, weekStart.toISOString().slice(0, 10), weekStart),
      WatchGoalsService.getCurrentSummary(userId, timeZone),
    ]);
    if (!profile) {
      return null;
    }

    const recentPosters = dedupeRecentPosters(summaryData.recentRows, 5);
    const overlays = await loadMediaOverlays(
      locale,
      recentPosters.map((poster) => ({ mediaType: "movie" as const, tmdbId: poster.tmdbId })),
    );
    return {
      id: profile.id,
      username: profile.username,
      displayUsername: profile.displayUsername,
      avatarUrl: profile.avatarUrl,
      counts: {
        logs: summaryData.logs,
        followers: summaryData.followers,
        following: summaryData.following,
      },
      recentPosters: recentPosters.map((poster) => {
        const localized = applyTitleTranslation(
          poster.title,
          overlays.get(`movie:${poster.tmdbId}:${locale}`) ?? null,
          locale,
        );
        return {
          ...poster,
          title: localized.title,
          translationFallback: localized.translationFallback,
        };
      }),
      week,
      goal,
    };
  }
}
