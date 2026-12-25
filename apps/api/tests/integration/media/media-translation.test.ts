import { describe, expect, it } from "bun:test";
import { randomInt } from "node:crypto";
import { sql } from "drizzle-orm";
import { db } from "../../../src/infrastructure/database/db";
import { MediaTranslationRepository } from "../../../src/modules/media/repositories/media-translation.repository";
import { MediaTranslationService } from "../../../src/modules/media/services/media-translation.service";

const randomTmdbId = () => randomInt(800_000_000, 899_999_999);

type IndexRow = { indexdef: string };
type ColumnRow = { is_nullable: string; data_type: string; column_default: string | null };

describe("media_translation schema", () => {
  it("has the composite unique index, cached_at index and nullable profile.locale column", async () => {
    const [indexes, columns] = await Promise.all([
      db.execute<IndexRow>(sql`
        SELECT indexdef FROM pg_indexes WHERE tablename = 'media_translation'
      `),
      db.execute<ColumnRow>(sql`
        SELECT is_nullable, data_type, column_default
        FROM information_schema.columns
        WHERE table_name = 'profile' AND column_name = 'locale'
      `),
    ]);

    const indexDefs = indexes.rows.map((row) => row.indexdef);
    expect(
      indexDefs.some(
        (def) =>
          def.includes("UNIQUE") &&
          def.includes("(media_type, tmdb_id, locale)"),
      ),
    ).toBe(true);
    expect(indexDefs.some((def) => def.includes("(cached_at)"))).toBe(true);
    expect(columns.rows).toEqual([
      { is_nullable: "YES", data_type: "text", column_default: null },
    ]);
  });
});

describe("MediaTranslationRepository and MediaTranslationService", () => {
  it("upserts idempotently, batch-loads by locale, localizes and deletes by media/tmdb ids", async () => {
    const movieId = randomTmdbId();
    const otherMovieId = randomTmdbId();
    const seriesId = randomTmdbId();

    try {
      const saved = await MediaTranslationService.saveTranslations("movie", movieId, {
        tr: {
          title: "  Türkçe Film  ",
          overview: "  Türkçe özet  ",
          tagline: "  Türkçe slogan  ",
        },
        en: { title: "Ignored English overlay" },
      });
      expect(saved).toBe(1);
      expect(
        await MediaTranslationService.saveTranslations("tv", seriesId, {
          tr: { title: "Türkçe Dizi", overview: null, tagline: null },
        }),
      ).toBe(1);

      const loaded = await MediaTranslationRepository.findMany("tr", [
        { mediaType: "movie", tmdbId: movieId },
        { mediaType: "movie", tmdbId: otherMovieId },
        { mediaType: "tv", tmdbId: seriesId },
      ]);
      expect(loaded.size).toBe(2);
      expect(loaded.get(`movie:${movieId}:tr`)).toMatchObject({
        title: "Türkçe Film",
        overview: "Türkçe özet",
        tagline: "Türkçe slogan",
      });
      expect(loaded.get(`tv:${seriesId}:tr`)).toMatchObject({
        title: "Türkçe Dizi",
        overview: null,
        tagline: null,
      });
      expect(await MediaTranslationRepository.findMany("en", [
        { mediaType: "movie", tmdbId: movieId },
      ])).toEqual(new Map());

      // Idempotent ensure/refresh update the same composite row.
      expect(
        await MediaTranslationService.ensureTranslations("movie", movieId, {
          tr: { title: "Güncel Film", overview: "Güncel özet", tagline: null },
        }),
      ).toBe(1);
      const updated = await MediaTranslationRepository.findMany("tr", [
        { mediaType: "movie", tmdbId: movieId },
      ]);
      expect(updated.get(`movie:${movieId}:tr`)).toMatchObject({
        title: "Güncel Film",
        overview: "Güncel özet",
        tagline: null,
      });

      // Duplicate composite keys in one batch are collapsed before ON CONFLICT.
      expect(
        await MediaTranslationRepository.upsertMany([
          {
            mediaType: "movie",
            tmdbId: otherMovieId,
            locale: "tr",
            title: "First",
            overview: null,
            tagline: null,
          },
          {
            mediaType: "movie",
            tmdbId: otherMovieId,
            locale: "tr",
            title: "Second",
            overview: "Second overview",
            tagline: null,
          },
        ]),
      ).toBe(1);
      const duplicates = await MediaTranslationRepository.findMany("tr", [
        { mediaType: "movie", tmdbId: otherMovieId },
      ]);
      expect(duplicates.get(`movie:${otherMovieId}:tr`)).toMatchObject({
        title: "Second",
        overview: "Second overview",
      });

      // Batch apply / localize keeps English for missing overlays and flags it.
      const localized = await MediaTranslationService.localizeItems("tr", [
        {
          mediaType: "movie",
          tmdbId: movieId,
          title: "English title",
          overview: "English overview",
          tagline: "English tagline",
        },
        {
          mediaType: "movie",
          tmdbId: randomTmdbId(),
          title: "Missing title",
          overview: "Missing overview",
          tagline: null,
        },
      ]);
      expect(localized[0]).toMatchObject({
        title: "Güncel Film",
        overview: "Güncel özet",
        tagline: "English tagline",
        translationFallback: true,
      });
      expect(localized[1]).toMatchObject({
        title: "Missing title",
        overview: "Missing overview",
        translationFallback: true,
      });

      const mapped = await MediaTranslationService.applyToItems(
        "tr",
        [{ mediaType: "tv", tmdbId: seriesId, title: "English series" }],
        (item, overlay) => ({ title: overlay?.title ?? item.title }),
      );
      expect(mapped).toEqual([{ title: "Türkçe Dizi" }]);

      // Default locale returns input text without needing an overlay.
      const english = await MediaTranslationService.localizeItems("en", [
        { mediaType: "movie", tmdbId: movieId, title: "English title", overview: null, tagline: null },
      ]);
      expect(english[0]).toMatchObject({
        title: "English title",
        overview: null,
        translationFallback: false,
      });

      // Refresh with an empty extraction clears stale overlay rows.
      expect(await MediaTranslationService.refreshTranslations("movie", movieId, {})).toBe(1);
      expect(
        await MediaTranslationRepository.findMany("tr", [
          { mediaType: "movie", tmdbId: movieId },
        ]),
      ).toEqual(new Map());

      // Delete is scoped to media type + tmdb ids.
      expect(await MediaTranslationService.deleteForTmdbIds("movie", [otherMovieId])).toBe(1);
      const remaining = await MediaTranslationRepository.findMany("tr", [
        { mediaType: "movie", tmdbId: otherMovieId },
        { mediaType: "tv", tmdbId: seriesId },
      ]);
      expect(remaining.has(`movie:${otherMovieId}:tr`)).toBe(false);
      expect(remaining.has(`tv:${seriesId}:tr`)).toBe(true);
    } finally {
      await MediaTranslationRepository.deleteByTmdbIds("movie", [movieId, otherMovieId]);
      await MediaTranslationRepository.deleteByTmdbIds("tv", [seriesId]);
    }
  });
});
