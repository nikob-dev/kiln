import { Hono } from "hono";
import { auth } from "./auth";
import { sql } from "./db";

// Every /api/* request lands here (see src/routes/api/$.ts). Pages stay in TanStack Start.
export const api = new Hono().basePath("/api");

api.get("/health", async (c) => {
	await sql`SELECT 1`;
	return c.json({ status: "ok" });
});

api.on(["GET", "POST"], "/auth/*", (c) => auth.handler(c.req.raw));
