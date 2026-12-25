import { describe, expect, it } from "bun:test";
import { resolveBackfillDatabaseUrl, resolveSeedDatabaseUrl } from "../../../scripts/seed-local/database-url";

describe("resolveSeedDatabaseUrl", () => {
  it("accepts local Postgres hosts including IPv6 loopback", () => {
    const urls = [
      "postgres://interis:interis@localhost:5432/interis",
      "postgres://interis:interis@127.0.0.1:5432/interis",
      "postgres://interis:interis@[::1]:5432/interis",
      "postgres://interis:interis@postgres:5432/interis",
    ];
    for (const url of urls) {
      expect(resolveSeedDatabaseUrl(url)).toBe(url);
    }
  });

  it("rejects missing, invalid, Neon and remote hosts", () => {
    expect(() => resolveSeedDatabaseUrl(undefined)).toThrow("DIRECT_DATABASE_URL is required");
    expect(() => resolveSeedDatabaseUrl("not a url")).toThrow("not a valid URL");
    expect(() => resolveSeedDatabaseUrl("postgres://u:p@ep-test.us-east-1.aws.neon.tech/db")).toThrow(
      "Refusing to seed a Neon database",
    );
    expect(() => resolveSeedDatabaseUrl("postgres://u:p@db.example.com/db")).toThrow(
      'non-local Postgres host "db.example.com"',
    );
    expect(() =>
      resolveSeedDatabaseUrl("postgres://u:p@localhost:5432/db?host=ep-test.us-east-1.aws.neon.tech"),
    ).toThrow("host query parameter");
  });

  it("applies the same local-only guard to the translation backfill script", () => {
    expect(resolveBackfillDatabaseUrl("postgres://interis:interis@localhost:5432/interis")).toBe(
      "postgres://interis:interis@localhost:5432/interis",
    );
    expect(() =>
      resolveBackfillDatabaseUrl("postgres://u:p@ep-test.us-east-1.aws.neon.tech/db"),
    ).toThrow("Refusing to backfill a Neon database");
    expect(() => resolveBackfillDatabaseUrl("postgres://u:p@db.example.com/db")).toThrow(
      'non-local Postgres host "db.example.com"',
    );
  });
});
