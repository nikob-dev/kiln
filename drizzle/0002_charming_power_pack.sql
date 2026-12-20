ALTER TABLE "note" ADD COLUMN "published_at" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "note_published_at_idx" ON "note" USING btree ("published_at");