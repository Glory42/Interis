import { and, eq, inArray } from "drizzle-orm";
import { mediaTranslations } from "../../src/modules/media/media-translation.entity";
import { FILM_KEYS } from "./catalog-films-data";
import { SERIES_KEYS } from "./catalog-series-data";
import { FILM_TRANSLATIONS, SERIES_TRANSLATIONS } from "./translation-data";
import type { SeedCatalog, SeedDb } from "./types";

const buildRows = (catalog: SeedCatalog, now: Date) => {
  const filmRows = FILM_KEYS.flatMap((key) => {
    const translation = FILM_TRANSLATIONS[key];
    const film = catalog.films.get(key);
    if (!translation || !film) return [];
    return [{
      mediaType: "movie",
      tmdbId: film.tmdbId,
      locale: "tr",
      ...translation,
      cachedAt: now,
    }];
  });
  const seriesRows = SERIES_KEYS.flatMap((key) => {
    const translation = SERIES_TRANSLATIONS[key];
    const series = catalog.series.get(key);
    if (!translation || !series) return [];
    return [{
      mediaType: "tv",
      tmdbId: series.tmdbId,
      locale: "tr",
      ...translation,
      cachedAt: now,
    }];
  });
  return [...filmRows, ...seriesRows];
};

// Replaces only the synthetic seed titles' overlays so the intentionally
// untranslated examples stay untranslated across reruns.
export const seedTranslations = async (
  db: SeedDb,
  catalog: SeedCatalog,
  now: Date,
): Promise<number> => {
  const filmIds = [...catalog.films.values()].map((film) => film.tmdbId);
  const seriesIds = [...catalog.series.values()].map((series) => series.tmdbId);
  await Promise.all([
    db
      .delete(mediaTranslations)
      .where(
        and(
          eq(mediaTranslations.mediaType, "movie"),
          inArray(mediaTranslations.tmdbId, filmIds),
        ),
      ),
    db
      .delete(mediaTranslations)
      .where(
        and(
          eq(mediaTranslations.mediaType, "tv"),
          inArray(mediaTranslations.tmdbId, seriesIds),
        ),
      ),
  ]);

  const rows = buildRows(catalog, now);
  if (rows.length > 0) {
    await db.insert(mediaTranslations).values(rows);
  }
  return rows.length;
};
