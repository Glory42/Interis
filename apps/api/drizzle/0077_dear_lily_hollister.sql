CREATE INDEX "le_list_idx" ON "list_entry" USING btree ("list_id");--> statement-breakpoint
CREATE INDEX "le_movie_idx" ON "list_entry" USING btree ("movie_id") WHERE movie_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX "le_series_idx" ON "list_entry" USING btree ("tv_series_id") WHERE tv_series_id IS NOT NULL;--> statement-breakpoint
CREATE INDEX "list_like_list_idx" ON "list_like" USING btree ("list_id");