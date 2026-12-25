import { randomInt } from "node:crypto";
import { db } from "../../../src/infrastructure/database/db";
import { films } from "../../../src/modules/films/films.entity";
import { mediaTranslations } from "../../../src/modules/media/media-translation.entity";
import { tvSeries } from "../../../src/modules/tv/tv.entity";

// MoviesCacheService/SerialsCacheService.findOrCreate() checks the DB by
// tmdbId before ever hitting the TMDB API — seeding rows directly here lets
// list-item tests exercise the real add/remove flow without any network
// call or a live TMDB_ACCESS_TOKEN. Titles get a Turkish overlay by default
// so existing write-path tests never reach TMDB for a missing translation;
// pass `{ translated: false }` when a test needs the missing-overlay path.
const randomTmdbId = (): number => randomInt(1_000_000, 999_000_000);

type SeedMediaOptions = { translated?: boolean };

export const seedTestFilm = async (
  title = "Test Movie",
  options: SeedMediaOptions = {},
): Promise<{ id: number; tmdbId: number }> => {
  const tmdbId = randomTmdbId();
  const [row] = await db
    .insert(films)
    .values({ tmdbId, title })
    .returning({ id: films.id, tmdbId: films.tmdbId });

  if (!row) {
    throw new Error("Failed to seed test movie");
  }

  if (options.translated !== false) {
    await db.insert(mediaTranslations).values({
      mediaType: "movie",
      tmdbId: row.tmdbId,
      locale: "tr",
      title: `${title} (TR)`,
    });
  }

  return row;
};

export const seedTestSeries = async (
  title = "Test Serial",
  options: SeedMediaOptions = {},
): Promise<{ id: number; tmdbId: number }> => {
  const tmdbId = randomTmdbId();
  const [row] = await db
    .insert(tvSeries)
    .values({ tmdbId, title })
    .returning({ id: tvSeries.id, tmdbId: tvSeries.tmdbId });

  if (!row) {
    throw new Error("Failed to seed test serial");
  }

  if (options.translated !== false) {
    await db.insert(mediaTranslations).values({
      mediaType: "tv",
      tmdbId: row.tmdbId,
      locale: "tr",
      title: `${title} (TR)`,
    });
  }

  return row;
};
