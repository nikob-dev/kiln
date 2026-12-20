import { expect, type Page } from "@playwright/test";

// Shared by the *.e2e.ts files; not a test file itself.
export const password = "correct-horse-battery";

export function uniqueEmail(): string {
	return `e2e-${crypto.randomUUID()}@example.com`;
}

// The nav no longer shows the email, so ask the session endpoint who is signed in.
export async function expectSignedInAs(page: Page, email: string) {
	await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
	const response = await page.request.get("/api/auth/get-session");
	const session = (await response.json()) as { user?: { email: string } };
	expect(session.user?.email).toBe(email);
}

export async function signUp(page: Page, email = uniqueEmail()) {
	await page.goto("/sign-up");
	await page.getByLabel("Name").fill("E2E User");
	await page.getByLabel("Email").fill(email);
	await page.getByLabel("Password").fill(password);
	await page.getByRole("button", { name: "Create account" }).click();
	await expectSignedInAs(page, email);
	return email;
}

export async function signIn(page: Page, email: string) {
	await page.goto("/sign-in");
	await page.getByLabel("Email").fill(email);
	await page.getByLabel("Password").fill(password);
	await page.getByRole("button", { name: "Sign in" }).click();
	await expectSignedInAs(page, email);
}
