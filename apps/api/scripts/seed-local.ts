import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "../src/infrastructure/database/entities";
import {
  SEED_EMAIL_DOMAIN,
  SEED_PASSWORD,
  SEED_SECURITY_ANSWER,
} from "./seed-local/accounts-data";
import { resolveSeedDatabaseUrl } from "./seed-local/database-url";
import { runSeed } from "./seed-local/run";

const main = async (): Promise<void> => {
  const connectionString = resolveSeedDatabaseUrl(
    process.env.DIRECT_DATABASE_URL ?? process.env.DATABASE_URL,
  );
  const pool = new Pool({ connectionString });
  const db = drizzle(pool, { schema });

  try {
    console.info("Seeding local Interis database...");
    const summary = await runSeed(db, new Date(), (message) => console.info(`  ${message}`));
    console.info("Seed complete.");
    console.info(
      [
        `  Accounts: ${summary.accounts}`,
        `  Catalog: ${summary.films} films, ${summary.series} series`,
        `  Turkish overlays: ${summary.translations} titles`,
        `  Film logs: ${summary.filmLogs}`,
        `  Series logs: ${summary.seriesLogs}`,
        `  Series progress tracks: ${summary.seriesTracks}`,
        `  Reviews: ${summary.reviews} (${summary.standaloneReviews} standalone)`,
        `  Lists: ${summary.lists}`,
        `  Follows: ${summary.follows}`,
        `  Posts: ${summary.posts}`,
        `  Activities: ${summary.activities}`,
      ].join("\n"),
    );
    console.info(
      `\nSign in with any seeded account, e.g. demo@${SEED_EMAIL_DOMAIN} / ${SEED_PASSWORD}` +
        `\nRecovery question answer for all seeded accounts: ${SEED_SECURITY_ANSWER}`,
    );
  } finally {
    await pool.end();
  }
};

await main();
