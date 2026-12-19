import { afterAll } from "bun:test";
import { sql } from "#/server/db";

// One shared connection pool for every test file; close it once, after the whole run.
afterAll(async () => {
	await sql.end();
});
