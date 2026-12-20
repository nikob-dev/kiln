import { eq } from "drizzle-orm";
import { api } from "./api";
import { db } from "./db";
import { env } from "./env";
import { user } from "./schema";

// Helpers for *.test.ts files. Not a test file itself, so bun test skips it.
export const origin = env.BETTER_AUTH_URL;
export const testPassword = "correct-horse-battery";

// Unique per run, so suites can repeat against the same database.
export function uniqueEmail(): string {
	return `test-${crypto.randomUUID()}@example.com`;
}

export interface SignedUp {
	email: string;
	cookie: string;
	response: Response;
}

export async function signUp(email = uniqueEmail()): Promise<SignedUp> {
	const response = await api.request("/api/auth/sign-up/email", {
		method: "POST",
		headers: { "content-type": "application/json", origin },
		body: JSON.stringify({ name: "Test User", email, password: testPassword }),
	});
	// Keep only name=value from each Set-Cookie, the way a browser would send them back.
	const cookie = response.headers
		.getSetCookie()
		.map((setCookie) => setCookie.split(";")[0])
		.join("; ");
	return { email, cookie, response };
}

export async function userId(account: SignedUp): Promise<string> {
	return ((await account.response.clone().json()) as { user: { id: string } })
		.user.id;
}

// Runs fn with SITE_OWNER_EMAIL set to email (or unset), then restores it.
export async function withSiteOwner(
	email: string | undefined,
	fn: () => Promise<void>,
): Promise<void> {
	const previous = env.SITE_OWNER_EMAIL;
	env.SITE_OWNER_EMAIL = email;
	try {
		await fn();
	} finally {
		env.SITE_OWNER_EMAIL = previous;
	}
}

// Stands in for clicking the verification link; the site owner must be verified.
export async function verifyEmail(email: string): Promise<void> {
	await db
		.update(user)
		.set({ emailVerified: true })
		.where(eq(user.email, email));
}

// A verified account: what the site owner looks like in production.
export async function signUpVerified(): Promise<SignedUp> {
	const account = await signUp();
	await verifyEmail(account.email);
	return account;
}
