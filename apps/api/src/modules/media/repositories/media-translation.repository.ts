import { normalizeLocale, type Locale } from "@interis/contracts";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "../../../infrastructure/database/db";
import type { MediaType } from "../constants/media-type.constant";
import { mediaTranslationKey } from "../helpers/media-translation.helper";
import { mediaTranslations } from "../media-translation.entity";

export type MediaTranslationRef = {
  mediaType: MediaType;
  tmdbId: number;
};

export type MediaTranslationRow = typeof mediaTranslations.$inferSelect;

export type MediaTranslationUpsert = MediaTranslationRef & {
  locale: Locale;
  title?: string | null;
  overview?: string | null;
  tagline?: string | null;
};

export class MediaTranslationRepository {
  static async existsForTitle(mediaType: MediaType, tmdbId: number): Promise<boolean> {
    const [row] = await db
      .select({ id: mediaTranslations.id })
      .from(mediaTranslations)
      .where(
        and(
          eq(mediaTranslations.mediaType, mediaType),
          eq(mediaTranslations.tmdbId, tmdbId),
        ),
      )
      .limit(1);
    return Boolean(row);
  }

  // At most one query per media type; the unique index covers the lookup columns.
  static async findMany(
    locale: Locale,
    refs: MediaTranslationRef[],
  ): Promise<Map<string, MediaTranslationRow>> {
    const tmdbIdsByType = new Map<MediaType, Set<number>>();
    for (const ref of refs) {
      if (!Number.isFinite(ref.tmdbId)) {
        continue;
      }
      const ids = tmdbIdsByType.get(ref.mediaType) ?? new Set<number>();
      ids.add(ref.tmdbId);
      tmdbIdsByType.set(ref.mediaType, ids);
    }
    if (tmdbIdsByType.size === 0) {
      return new Map();
    }

    const rowGroups = await Promise.all(
      [...tmdbIdsByType.entries()].map(([mediaType, ids]) =>
        db
          .select()
          .from(mediaTranslations)
          .where(
            and(
              eq(mediaTranslations.locale, locale),
              eq(mediaTranslations.mediaType, mediaType),
              inArray(mediaTranslations.tmdbId, [...ids]),
            ),
          ),
      ),
    );
    const rows = rowGroups.flat();
    return new Map(
      rows.map((row) => [
        mediaTranslationKey(row.mediaType, row.tmdbId, normalizeLocale(row.locale)),
        row,
      ]),
    );
  }

  // Idempotent composite-key upsert; duplicate inputs are collapsed first so a
  // single ON CONFLICT statement never touches the same row twice.
  static async upsertMany(rows: MediaTranslationUpsert[]): Promise<number> {
    if (rows.length === 0) {
      return 0;
    }
    const rowsByKey = new Map<string, MediaTranslationUpsert>();
    for (const row of rows) {
      rowsByKey.set(mediaTranslationKey(row.mediaType, row.tmdbId, row.locale), row);
    }
    const now = new Date();
    const values = [...rowsByKey.values()].map((row) => ({
      mediaType: row.mediaType,
      tmdbId: row.tmdbId,
      locale: row.locale,
      title: row.title ?? null,
      overview: row.overview ?? null,
      tagline: row.tagline ?? null,
      cachedAt: now,
    }));

    const upserted = await db
      .insert(mediaTranslations)
      .values(values)
      .onConflictDoUpdate({
        target: [
          mediaTranslations.mediaType,
          mediaTranslations.tmdbId,
          mediaTranslations.locale,
        ],
        set: {
          title: sql`excluded.title`,
          overview: sql`excluded.overview`,
          tagline: sql`excluded.tagline`,
          cachedAt: sql`excluded.cached_at`,
        },
      })
      .returning({ id: mediaTranslations.id });
    return upserted.length;
  }

  static async deleteByTmdbIds(
    mediaType: MediaType,
    tmdbIds: number[],
  ): Promise<number> {
    const uniqueIds = [...new Set(tmdbIds)].filter((id) => Number.isFinite(id));
    if (uniqueIds.length === 0) {
      return 0;
    }
    const deleted = await db
      .delete(mediaTranslations)
      .where(
        and(
          eq(mediaTranslations.mediaType, mediaType),
          inArray(mediaTranslations.tmdbId, uniqueIds),
        ),
      )
      .returning({ id: mediaTranslations.id });
    return deleted.length;
  }
}
