import { z } from "zod";

// Parsed once at startup: a missing or malformed variable fails the boot, not a request.
const envSchema = z.object({
	DATABASE_URL: z.string().min(1),
	BETTER_AUTH_SECRET: z
		.string()
		.min(32, "generate one with: openssl rand -base64 32"),
	BETTER_AUTH_URL: z.url(),
});

export const env = envSchema.parse(process.env);
