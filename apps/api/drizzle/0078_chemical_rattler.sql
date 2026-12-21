ALTER TABLE "profile" ADD COLUMN "secret_theme_unlocked" boolean DEFAULT false NOT NULL;--> statement-breakpoint
UPDATE "profile" SET "secret_theme_unlocked" = true WHERE "theme" = 'red-room';