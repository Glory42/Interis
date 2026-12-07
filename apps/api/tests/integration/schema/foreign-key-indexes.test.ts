import { describe, expect, it } from "bun:test";
import { sql } from "drizzle-orm";
import { db } from "../../../src/infrastructure/database/db";

// A foreign key without a supporting index is a performance trap: deleting or
// updating the parent row has to scan the child table, and every reverse
// lookup ("lists containing this film", "who liked this list") is a seq scan.
//
// The catalog query deliberately ignores partial indexes. A partial index can
// still be the right answer, but proving that its predicate covers every row
// the query needs is a human decision, so those cases stay in this allowlist
// with the reason.
const EXEMPT_FOREIGN_KEYS: Record<string, string> = {
  "comment.user_id": "comments are read by review/post id, never filtered by author",
  "diary_tag.diary_entry_id":
    "covered by diary_tag_film_entry_tag_unique (diary_entry_id, tag) WHERE diary_entry_id IS NOT NULL",
  "diary_tag.serial_diary_entry_id":
    "covered by diary_tag_series_entry_tag_unique (serial_diary_entry_id, tag) WHERE serial_diary_entry_id IS NOT NULL",
  "list_entry.movie_id": "covered by le_movie_idx (movie_id) WHERE movie_id IS NOT NULL",
  "list_entry.tv_series_id": "covered by le_series_idx (tv_series_id) WHERE tv_series_id IS NOT NULL",
  "post_comment.user_id": "comments are read by post id, never filtered by author",
  "profile.suspended_by": "the only join goes user → profile (PK) → user (PK); no lookup by suspended_by",
  "report.resolved_by": "stored for audit history, never used as a filter",
  "serial_episode_interaction.series_id":
    "every read is by (user_id, series_id, season, episode), covered by the unique index",
  "serial_season_interaction.series_id":
    "every read is by (user_id, series_id, season), covered by the unique index",
};

type ForeignKeyRow = {
  constraint_name: string;
  table_name: string;
  columns: string[];
};

type IndexRow = {
  index_name: string;
  table_name: string;
  columns: string[];
};

const foreignKeyKey = (fk: ForeignKeyRow): string => `${fk.table_name}.${fk.columns.join(",")}`;

const hasLeadingIndex = (fk: ForeignKeyRow, indexes: IndexRow[]): boolean =>
  indexes.some(
    (index) =>
      index.table_name === fk.table_name &&
      fk.columns.every((column, position) => index.columns[position] === column),
  );

describe("foreign-key index coverage", () => {
  it("gives every foreign key a leading index or a documented exemption", async () => {
    const [foreignKeys, indexes] = await Promise.all([
      db.execute<ForeignKeyRow>(sql`
        SELECT
          con.conname::text AS constraint_name,
          con.conrelid::regclass::text AS table_name,
          ARRAY(
            SELECT att.attname::text
            FROM unnest(con.conkey) WITH ORDINALITY AS c(attnum, ord)
            JOIN pg_attribute att ON att.attrelid = con.conrelid AND att.attnum = c.attnum
            ORDER BY c.ord
          ) AS columns
        FROM pg_constraint con
        WHERE con.contype = 'f' AND con.connamespace = 'public'::regnamespace
        ORDER BY table_name, constraint_name
      `),
      db.execute<IndexRow>(sql`
        SELECT
          i.indexrelid::regclass::text AS index_name,
          i.indrelid::regclass::text AS table_name,
          ARRAY(
            SELECT att.attname::text
            FROM unnest(i.indkey::int2[]) WITH ORDINALITY AS c(attnum, ord)
            JOIN pg_attribute att ON att.attrelid = i.indrelid AND att.attnum = c.attnum
            WHERE c.ord <= i.indnkeyatts
            ORDER BY c.ord
          ) AS columns
        FROM pg_index i
        WHERE i.indisvalid
          AND i.indpred IS NULL
          AND i.indrelid::regclass::text NOT LIKE 'pg_%'
          AND NOT (0 = ANY(i.indkey::int2[]))
      `),
    ]);

    const missing = foreignKeys.rows.filter((fk) => !hasLeadingIndex(fk, indexes.rows));
    const unexpected = missing.filter((fk) => !(foreignKeyKey(fk) in EXEMPT_FOREIGN_KEYS));
    const missingKeys = new Set(missing.map(foreignKeyKey));
    const staleExemptions = Object.keys(EXEMPT_FOREIGN_KEYS).filter((key) => !missingKeys.has(key));

    expect(
      unexpected.map((fk) => `${foreignKeyKey(fk)} (${fk.constraint_name})`),
    ).toEqual([]);
    // Keep the allowlist honest: once an index lands, delete its exemption.
    expect(staleExemptions).toEqual([]);
  });
});
