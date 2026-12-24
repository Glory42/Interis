import { afterAll, describe, expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "../../../src/infrastructure/database/entities";
import { user } from "../../../src/infrastructure/database/auth.entity";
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
