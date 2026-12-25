import {
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";

// Locale-specific overlay for TMDB-sourced title/overview/tagline text. The
// canonical English copy stays on movie/tv_series; rows are only written on
// write/refresh/backfill paths, never by GET handlers.
export const mediaTranslations = pgTable(
  "media_translation",
  {
    id: serial("id").primaryKey(),
    mediaType: text("media_type").notNull(),
    tmdbId: integer("tmdb_id").notNull(),
    locale: text("locale").notNull(),
    title: text("title"),
    overview: text("overview"),
    tagline: text("tagline"),
    cachedAt: timestamp("cached_at").defaultNow().notNull(),
  },
  (table) => [
    unique("media_translation_media_type_tmdb_id_locale_unique").on(
      table.mediaType,
      table.tmdbId,
      table.locale,
    ),
    index("media_translation_cached_at_idx").on(table.cachedAt),
  ],
);
