import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { user } from "./auth-schema";

// All tables, for Drizzle and drizzle-kit. App tables go below the auth export.
export * from "./auth-schema";

export const note = pgTable(
	"note",
	{
		id: uuid("id").primaryKey().defaultRandom(),
		userId: text("user_id")
			.notNull()
			.references(() => user.id, { onDelete: "cascade" }),
		body: text("body").notNull(),
		createdAt: timestamp("created_at", { withTimezone: true })
			.notNull()
			.defaultNow(),
		// Set when the site owner publishes the note; null means private.
		publishedAt: timestamp("published_at", { withTimezone: true }),
	},
	(table) => [
		// One user's notes, newest first.
		index("note_user_id_created_at_idx").on(table.userId, table.createdAt),
		// Published notes, newest first.
		index("note_published_at_idx").on(table.publishedAt),
	],
);
