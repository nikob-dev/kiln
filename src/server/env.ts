import { z } from "zod";

// Parsed once at startup: a missing or malformed variable fails the boot, not a request.
export const envSchema = z
	.object({
		APP_ENV: z.enum(["local", "staging", "production"]).default("local"),
		DATABASE_URL: z.string().min(1),
		BETTER_AUTH_SECRET: z
			.string()
			.min(32, "generate one with: openssl rand -base64 32"),
		BETTER_AUTH_URL: z.url(),
		RESEND_API_KEY: z.string().min(1).optional(),
		EMAIL_FROM: z.string().default("kiln <noreply@mail.smelterlab.com>"),
		DEBUG_TOKEN: z.string().min(32).optional(),
		// The account whose published notes appear on the public site. Unset: none do.
		// .env.example ships it empty, and an empty value means unset, not invalid.
		SITE_OWNER_EMAIL: z.preprocess(
			(value) => (value === "" ? undefined : value),
			z
				.email()
				.transform((email) => email.toLowerCase())
				.optional(),
		),
	})
	.refine((value) => value.APP_ENV === "local" || value.RESEND_API_KEY, {
		message:
			"RESEND_API_KEY is required outside local (set it with infra/set-secret.sh)",
		path: ["RESEND_API_KEY"],
	});

export type Env = z.infer<typeof envSchema>;

export const env = envSchema.parse(process.env);
