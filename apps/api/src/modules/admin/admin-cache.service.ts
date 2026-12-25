import type { Locale } from "@interis/contracts";
import { memoryCacheCounters } from "../../infrastructure/cache/ttl-cache.helper";
import { mapWithConcurrency } from "../../commons/utils/map-with-concurrency";
import { logger } from "../../commons/utils/logger";
import { AuthService } from "../auth/auth.service";
import { MediaTranslationService } from "../media/services/media-translation.service";
import { AdminAuditService, type AuditActor } from "./admin-audit.service";
import { AdminMediaService } from "./admin-media.service";
import { ADMIN_MEDIA_KIND_TO_MEDIA_TYPE } from "./helpers/admin-media-kind.helper";
import { AdminCacheRepository, type CacheKind } from "./repositories/admin-cache.repository";

const REFRESH_COUNT = 25;
const REFRESH_CONCURRENCY = 5;
const BACKFILL_DEFAULT_LIMIT = 10;
const BACKFILL_MAX_LIMIT = 25;
const TRANSLATION_LOCALE: Locale = "tr";
const PURGE_BATCH_SIZE = 500;
const PURGE_MAX_BATCHES = 200;

const refreshOne = async (kind: CacheKind, id: number): Promise<boolean> => {
  try {
    return (await AdminMediaService.refreshUnaudited(kind, id)) !== null;
  } catch (error) {
    logger.warn({ err: error, kind, id }, "Cache refresh failed");
    return false;
  }
};

export class AdminCacheService {
  static async summary() {
    const [movie, serial] = await Promise.all([
      AdminCacheRepository.countTitles("movie", TRANSLATION_LOCALE),
      AdminCacheRepository.countTitles("serial", TRANSLATION_LOCALE),
    ]);
    return {
      startedAt: memoryCacheCounters.startedAt.toISOString(),
      memory: { hits: memoryCacheCounters.hits, misses: memoryCacheCounters.misses },
      titles: { movies: movie.total, serials: serial.total },
      translations: {
        movies: { translated: movie.translated, total: movie.total },
        serials: { translated: serial.translated, total: serial.total },
      },
      unreferenced: { movies: movie.unreferenced, serials: serial.unreferenced },
    };
  }

  // A few at a time so 25 TMDB calls don't land at once.
  static async refreshOldest(kind: CacheKind, actor: AuditActor) {
    const oldest = await AdminCacheRepository.oldestIds(kind, REFRESH_COUNT);
    const titles = await mapWithConcurrency(oldest, REFRESH_CONCURRENCY, async (row) => ({
      ...row,
      ok: await refreshOne(kind, row.id),
    }));
    await AdminAuditService.record(actor, {
      action: "cache.refresh_oldest",
      targetType: kind,
      targetId: "oldest",
      targetLabel: `${titles.filter((title) => title.ok).length} of ${titles.length} refreshed`,
    });
    return { titles };
  }

  // Refreshes the oldest cached titles that still lack a Turkish overlay, one
  // bounded batch at a time. Refreshed titles get a fresh cachedAt and rotate
  // behind untouched rows, so repeated calls keep making progress.
  static async backfillTranslations(
    input: { kind: CacheKind; limit?: number },
    actor: AuditActor,
  ) {
    const limit = Math.min(
      Math.max(1, Math.floor(input.limit ?? BACKFILL_DEFAULT_LIMIT)),
      BACKFILL_MAX_LIMIT,
    );
    const pending = await AdminCacheRepository.idsMissingTranslation(
      input.kind,
      TRANSLATION_LOCALE,
      limit,
    );
    const titles = await mapWithConcurrency(pending, REFRESH_CONCURRENCY, async (row) => ({
      ...row,
      ok: await refreshOne(input.kind, row.id),
    }));
    const refreshed = titles.filter((title) => title.ok).length;
    const coverage = await AdminCacheRepository.countTitles(input.kind, TRANSLATION_LOCALE);
    const remaining = coverage.total - coverage.translated;
    await AdminAuditService.record(actor, {
      action: "cache.backfill_translations",
      targetType: input.kind,
      targetId: "missing",
      targetLabel: `${refreshed} refreshed, ${remaining} remaining`,
    });
    return { refreshed, remaining, titles };
  }

  static async purgeUnreferenced(actor: AuditActor, adminPassword: string | undefined) {
    await AuthService.assertCurrentPassword(actor.id, adminPassword);
    const purgeKind = async (kind: CacheKind) => {
      let deleted = 0;
      const mediaType = ADMIN_MEDIA_KIND_TO_MEDIA_TYPE[kind];
      for (let batch = 0; batch < PURGE_MAX_BATCHES; batch += 1) {
        const result = await AdminCacheRepository.deleteUnreferencedBatch(kind, PURGE_BATCH_SIZE);
        deleted += result.deleted;
        if (result.deletedTmdbIds.length > 0) {
          await MediaTranslationService.deleteForTmdbIds(mediaType, result.deletedTmdbIds);
        }
        if (result.scanned < PURGE_BATCH_SIZE) break;
      }
      return deleted;
    };
    const purged = { movies: await purgeKind("movie"), serials: await purgeKind("serial") };
    await AdminAuditService.record(actor, {
      action: "cache.purge",
      targetType: "cache",
      targetId: "unreferenced",
      targetLabel: `${purged.movies} films, ${purged.serials} series`,
    });
    return purged;
  }
}
