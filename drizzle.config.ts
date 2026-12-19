import { defineConfig } from "drizzle-kit";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set (mise loads it from .env)");

export default defineConfig({
	dialect: "postgresql",
	schema: "./src/server/schema.ts",
	out: "./drizzle",
	dbCredentials: { url },
});
