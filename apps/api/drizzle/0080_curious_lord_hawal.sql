CREATE TABLE "media_translation" (
	"id" serial PRIMARY KEY NOT NULL,
	"media_type" text NOT NULL,
	"tmdb_id" integer NOT NULL,
	"locale" text NOT NULL,
	"title" text,
	"overview" text,
	"tagline" text,
	"cached_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "media_translation_media_type_tmdb_id_locale_unique" UNIQUE("media_type","tmdb_id","locale")
);
--> statement-breakpoint
ALTER TABLE "profile" ADD COLUMN "locale" text;--> statement-breakpoint
CREATE INDEX "media_translation_cached_at_idx" ON "media_translation" USING btree ("cached_at");