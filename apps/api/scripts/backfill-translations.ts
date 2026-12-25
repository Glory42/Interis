import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { mapWithConcurrency } from "../src/commons/utils/map-with-concurrency";
import { getFilmDetails } from "../src/infrastructure/tmdb/films";
import { getSeriesDetails } from "../src/infrastructure/tmdb/tv";
import { films } from "../src/modules/films/films.entity";
import { buildMediaTranslationRows } from "../src/modules/media/helpers/media-translation.helper";
import { mediaTranslations } from "../src/modules/media/media-translation.entity";
import type { MediaType } from "../src/modules/media/constants/media-type.constant";
import { tvSeries } from "../src/modules/tv/tv.entity";
import { resolveBackfillDatabaseUrl } from "./seed-local/database-url";

// Local-only translation backfill for cached titles. Production uses the
// audited, bounded admin endpoint instead:
//   POST /api/admin/cache/backfill-translations { kind: "movie" | "serial", limit? }
// This script only writes media_translation rows and never prints secrets.
const TRANSLATION_LOCALE = "tr";
const CONCURRENCY = 5;

type Candidate = { mediaType: MediaType; tmdbId: number; title: string };

const missingTranslationWhere = (table: typeof films | typeof tvSeries, mediaType: MediaType) =>
  sql`
    not exists (
      select 1 from ${mediaTranslations}
      where ${mediaTranslations.mediaType} = ${mediaType}
        and ${mediaTranslations.tmdbId} = ${table.tmdbId}
        and ${mediaTranslations.locale} = ${TRANSLATION_LOCALE}
    )
  `;

const upsertOverlays = async (
  db: ReturnType<typeof drizzle>,
  candidate: Candidate,
  translations: Parameters<typeof buildMediaTranslationRows>[2],
) => {
  const rows = buildMediaTranslationRows(candidate.mediaType, candidate.tmdbId, translations);
  if (rows.length === 0) {
    return 0;
  }
  const now = new Date();
  await db
    .insert(mediaTranslations)
    .values(rows.map((row) => ({ ...row, cachedAt: now })))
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
    });
  return rows.length;
};

const main = async (): Promise<void> => {
  const connectionString = resolveBackfillDatabaseUrl(
    process.env.DIRECT_DATABASE_URL ?? process.env.DATABASE_URL,
  );
  const pool = new Pool({ connectionString });
  const db = drizzle(pool);

  try {
    const [filmRows, seriesRows] = await Promise.all([
      db
        .select({ tmdbId: films.tmdbId, title: films.title })
        .from(films)
        .where(missingTranslationWhere(films, "movie")),
      db
        .select({ tmdbId: tvSeries.tmdbId, title: tvSeries.title })
        .from(tvSeries)
        .where(missingTranslationWhere(tvSeries, "tv")),
    ]);
    const candidates: Candidate[] = [
      ...filmRows.map((row) => ({ ...row, mediaType: "movie" as const })),
      ...seriesRows.map((row) => ({ ...row, mediaType: "tv" as const })),
    ];

    if (candidates.length === 0) {
      console.info("No cached titles are missing Turkish translation overlays.");
      return;
    }

    console.info(`Backfilling Turkish overlays for ${candidates.length} cached title(s)...`);
    const results = await mapWithConcurrency(candidates, CONCURRENCY, async (candidate) => {
      try {
        const translations =
          candidate.mediaType === "movie"
            ? (await getFilmDetails(candidate.tmdbId)).translations
            : (await getSeriesDetails(candidate.tmdbId)).translations;
        const overlays = await upsertOverlays(db, candidate, translations);
        return { ok: true, overlays };
      } catch (error) {
        const message = error instanceof Error ? error.message : "unknown error";
        console.warn(
          `  Failed ${candidate.mediaType} ${candidate.tmdbId} (${candidate.title}): ${message}`,
        );
        return { ok: false, overlays: 0 };
      }
    });

    const refreshed = results.filter((result) => result.ok).length;
    const overlays = results.reduce((sum, result) => sum + result.overlays, 0);
    console.info(
      `Done: refreshed ${refreshed}/${candidates.length} title(s), wrote ${overlays} overlay row(s).`,
    );
  } finally {
    await pool.end();
  }
};

await main();
