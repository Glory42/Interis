import { afterAll, describe, expect, it } from "bun:test";
import { and, eq, gte, lte, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "../../../src/infrastructure/database/entities";
import { user } from "../../../src/infrastructure/database/auth.entity";
import { mediaTranslations } from "../../../src/modules/media/media-translation.entity";
import { runSeed } from "../../../scripts/seed-local/run";
import { stableUuid } from "../../../scripts/seed-local/context";
import { resolveSeedDatabaseUrl } from "../../../scripts/seed-local/database-url";

class RollbackError extends Error {}

const connectionString = resolveSeedDatabaseUrl(process.env.DIRECT_DATABASE_URL);
const pool = new Pool({ connectionString });
const seedDb = drizzle(pool, { schema });

afterAll(async () => {
  await pool.end();
});

describe("local seed reruns", () => {
  it("resets seed accounts after an email edit and preserves non-seed accounts", async () => {
    try {
      await seedDb.transaction(async (tx) => {
        const first = await runSeed(tx, new Date());
        expect(first.accounts).toBe(7);
        expect(first.translations).toBeGreaterThanOrEqual(5);
        const firstTranslations = await tx
          .select({ mediaType: mediaTranslations.mediaType, tmdbId: mediaTranslations.tmdbId })
          .from(mediaTranslations)
          .where(
            and(
              eq(mediaTranslations.locale, "tr"),
              or(
                and(
                  eq(mediaTranslations.mediaType, "movie"),
                  gte(mediaTranslations.tmdbId, 88000001),
                  lte(mediaTranslations.tmdbId, 88000020),
                ),
                and(
                  eq(mediaTranslations.mediaType, "tv"),
                  gte(mediaTranslations.tmdbId, 89000001),
                  lte(mediaTranslations.tmdbId, 89000008),
                ),
              ),
            ),
          );
        expect(firstTranslations.length).toBe(first.translations);
        expect(firstTranslations.length).toBeLessThan(first.films + first.series);

        const demoId = stableUuid("user:demo");
        await tx.update(user).set({ email: "edited-demo@example.com" }).where(eq(user.id, demoId));

        const keepId = crypto.randomUUID();
        const keepEmail = `keep-${keepId}@example.com`;
        await tx.insert(user).values({
          id: keepId,
          name: "Keep Me",
          email: keepEmail,
          username: `keep_${keepId.slice(0, 8)}`,
        });

        const second = await runSeed(tx, new Date());
        expect(second.accounts).toBe(7);
        expect(second.translations).toBe(first.translations);
        const secondTranslations = await tx
          .select({ mediaType: mediaTranslations.mediaType, tmdbId: mediaTranslations.tmdbId })
          .from(mediaTranslations)
          .where(
            and(
              eq(mediaTranslations.locale, "tr"),
              or(
                and(
                  eq(mediaTranslations.mediaType, "movie"),
                  gte(mediaTranslations.tmdbId, 88000001),
                  lte(mediaTranslations.tmdbId, 88000020),
                ),
                and(
                  eq(mediaTranslations.mediaType, "tv"),
                  gte(mediaTranslations.tmdbId, 89000001),
                  lte(mediaTranslations.tmdbId, 89000008),
                ),
              ),
            ),
          );
        expect(secondTranslations.length).toBe(firstTranslations.length);

        const [demo] = await tx
          .select({ email: user.email })
          .from(user)
          .where(eq(user.id, demoId));
        expect(demo?.email).toBe("demo@seed.interis.local");

        const [kept] = await tx
          .select({ id: user.id })
          .from(user)
          .where(eq(user.id, keepId));
        expect(kept?.id).toBe(keepId);

        throw new RollbackError();
      });
    } catch (error) {
      if (!(error instanceof RollbackError)) throw error;
    }
  }, 30_000);
});
