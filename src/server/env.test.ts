import { describe, expect, test } from "bun:test";
import { envSchema } from "./env";

const required = {
	DATABASE_URL: "postgres://localhost/app",
	BETTER_AUTH_SECRET: "x".repeat(32),
	BETTER_AUTH_URL: "http://localhost:3000",
};

describe("env", () => {
	test("env_site_owner_empty_string_means_unset", () => {
		const parsed = envSchema.parse({
			...required,
			SITE_OWNER_EMAIL: "",
		});
		expect(parsed.SITE_OWNER_EMAIL).toBeUndefined();
	});

	test("env_site_owner_is_lowercased", () => {
		const parsed = envSchema.parse({
			...required,
			SITE_OWNER_EMAIL: "Niko@Example.com",
		});
		expect(parsed.SITE_OWNER_EMAIL).toBe("niko@example.com");
	});
});
