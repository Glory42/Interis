import { films } from "../../src/modules/films/films.entity";
import { tvSeries } from "../../src/modules/tv/tv.entity";
import { FILMS } from "./catalog-films-data";
import { SERIES } from "./catalog-series-data";
import type { CatalogFilm, CatalogSeries, SeedCatalog, SeedDb } from "./types";

// Upsert seeded titles so a rerun refreshes metadata without cascading away
// users' logs or lists attached to the cached rows.
export const seedCatalog = async (db: SeedDb, now: Date): Promise<SeedCatalog> => {
  const filmMap = new Map<CatalogFilm["key"], CatalogFilm>();

  for (const definition of FILMS) {
    const { key, ...values } = definition;
    const [row] = await db
      .insert(films)
      .values({ ...values, cachedAt: now })
      .onConflictDoUpdate({
        target: films.tmdbId,
        set: { ...values, cachedAt: now },
      })
      .returning({ id: films.id });

    if (!row) {
      throw new Error(`Failed to upsert seeded film "${key}"`);
    }
    filmMap.set(key, { ...definition, id: row.id });
  }

  const seriesMap = new Map<CatalogSeries["key"], CatalogSeries>();

  for (const definition of SERIES) {
    const { key, seasonEpisodes, ...values } = definition;
    const [row] = await db
      .insert(tvSeries)
      .values({
        ...values,
        numberOfSeasons: seasonEpisodes.length,
        numberOfEpisodes: seasonEpisodes.reduce((total, count) => total + count, 0),
        cachedAt: now,
      })
      .onConflictDoUpdate({
        target: tvSeries.tmdbId,
        set: {
          ...values,
          numberOfSeasons: seasonEpisodes.length,
          numberOfEpisodes: seasonEpisodes.reduce((total, count) => total + count, 0),
          cachedAt: now,
        },
      })
      .returning({ id: tvSeries.id });

    if (!row) {
      throw new Error(`Failed to upsert seeded series "${key}"`);
    }
    seriesMap.set(key, {
      ...definition,
      id: row.id,
      numberOfSeasons: seasonEpisodes.length,
      numberOfEpisodes: seasonEpisodes.reduce((total, count) => total + count, 0),
    });
  }

  return { films: filmMap, series: seriesMap };
};
