import { afterAll, describe, expect, test } from "bun:test";
import { api } from "./api";
import { sql } from "./db";
import { env } from "./env";

const origin = env.BETTER_AUTH_URL;

// Unique per run, so the suite can repeat against the same database.
function uniqueEmail(): string {
	return `test-${crypto.randomUUID()}@example.com`;
}

afterAll(async () => {
	await sql.end();
});

describe("api", () => {
	test("api_health_returns_ok_when_database_answers", async () => {
		const response = await api.request("/api/health");
		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ status: "ok" });
	});

	test("api_unknown_path_returns_404", async () => {
		const response = await api.request("/api/does-not-exist");
		expect(response.status).toBe(404);
	});

	test("api_sign_up_then_get_session_returns_the_new_user", async () => {
		const email = uniqueEmail();
		const signUp = await api.request("/api/auth/sign-up/email", {
			method: "POST",
			headers: { "content-type": "application/json", origin },
			body: JSON.stringify({
				name: "Test User",
				email,
				password: "correct-horse-battery",
			}),
		});
		expect(signUp.status).toBe(200);
		const cookie = signUp.headers.get("set-cookie");
		expect(cookie).toBeTruthy();

		const session = await api.request("/api/auth/get-session", {
			headers: { cookie: cookie ?? "", origin },
		});
		expect(session.status).toBe(200);
		const body = (await session.json()) as { user: { email: string } };
		expect(body.user.email).toBe(email);
	});

	test("api_sign_in_with_wrong_password_is_rejected", async () => {
		const email = uniqueEmail();
		await api.request("/api/auth/sign-up/email", {
			method: "POST",
			headers: { "content-type": "application/json", origin },
			body: JSON.stringify({
				name: "Test User",
				email,
				password: "correct-horse-battery",
			}),
		});
		const signIn = await api.request("/api/auth/sign-in/email", {
			method: "POST",
			headers: { "content-type": "application/json", origin },
			body: JSON.stringify({ email, password: "wrong-password-123" }),
		});
		expect(signIn.status).toBe(401);
	});
});
