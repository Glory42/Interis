import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "../src/infrastructure/database/entities";
import {
  SEED_EMAIL_DOMAIN,
  SEED_PASSWORD,
  SEED_SECURITY_ANSWER,
} from "./seed-local/accounts-data";
import { runSeed } from "./seed-local/run";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "::1", "postgres"]);

const resolveDatabaseUrl = (): string => {
  const raw = process.env.DIRECT_DATABASE_URL ?? process.env.DATABASE_URL;
  if (!raw) {
    throw new Error(
      "DIRECT_DATABASE_URL is required. Point it at the local Postgres started by docker compose.",
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error("DIRECT_DATABASE_URL is not a valid URL");
  }

  if (/\.neon\.tech$/i.test(parsed.hostname)) {
    throw new Error("Refusing to seed a Neon database. Use the local Postgres from docker compose.");
  }

  if (!LOCAL_HOSTS.has(parsed.hostname)) {
    throw new Error(
      `Refusing to seed non-local Postgres host "${parsed.hostname}". Use localhost/docker postgres.`,
    );
  }

  return raw;
};

const main = async (): Promise<void> => {
  const connectionString = resolveDatabaseUrl();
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
