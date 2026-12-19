import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

// Fly's release_command runs this once per deploy, before new machines start.
// A failure here stops the deploy, so a bad migration never meets new code.
const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");

// onnotice: re-runs print harmless "already exists, skipping" notices; the result line is what matters.
const sql = postgres(url, { max: 1, onnotice: () => {} });
try {
	await migrate(drizzle(sql), {
		migrationsFolder: process.env.MIGRATIONS_DIR ?? "./drizzle",
	});
	console.log(
		JSON.stringify({
			time: new Date().toISOString(),
			level: "info",
			event: "migrate.done",
		}),
	);
} finally {
	await sql.end();
}
