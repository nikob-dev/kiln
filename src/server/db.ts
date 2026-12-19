import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env } from "./env";
import * as schema from "./schema";

// idle_timeout closes unused connections after 60s, so a serverless Postgres
// (Neon) can scale to zero between requests instead of being held awake.
export const sql = postgres(env.DATABASE_URL, { max: 10, idle_timeout: 60 });
export const db = drizzle(sql, { schema });
