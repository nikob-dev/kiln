import { describe, expect, test } from "bun:test";
import { api } from "./api";
import { origin, signUp, testPassword } from "./testing";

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
		const { email, cookie, response } = await signUp();
		expect(response.status).toBe(200);
		expect(cookie).toContain("session_token=");

		const session = await api.request("/api/auth/get-session", {
			headers: { cookie, origin },
		});
		expect(session.status).toBe(200);
		const body = (await session.json()) as { user: { email: string } };
		expect(body.user.email).toBe(email);
	});

	test("api_sign_in_with_wrong_password_is_rejected", async () => {
		const { email } = await signUp();
		const signIn = await api.request("/api/auth/sign-in/email", {
			method: "POST",
			headers: { "content-type": "application/json", origin },
			body: JSON.stringify({ email, password: `${testPassword}-wrong` }),
		});
		expect(signIn.status).toBe(401);
	});
});

describe("api operations", () => {
	test("api_live_returns_ok_without_touching_the_database", async () => {
		const response = await api.request("/api/live");
		expect(response.status).toBe(200);
		expect(await response.json()).toEqual({ status: "ok" });
	});

	test("api_debug_error_is_404_without_a_token", async () => {
		const response = await api.request("/api/debug/error");
		expect(response.status).toBe(404);
	});

	test("api_debug_error_is_404_with_a_wrong_token", async () => {
		const response = await api.request("/api/debug/error", {
			headers: { "x-debug-token": "x".repeat(40) },
		});
		expect(response.status).toBe(404);
	});
});
