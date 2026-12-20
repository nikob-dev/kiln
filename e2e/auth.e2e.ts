import { expect, test } from "@playwright/test";
import { expectSignedInAs, password, uniqueEmail } from "./helpers";

test("auth_sign_up_sign_out_sign_in_round_trip", async ({ page }) => {
	const email = uniqueEmail();

	await page.goto("/sign-up");
	await page.getByLabel("Name").fill("E2E User");
	await page.getByLabel("Email").fill(email);
	await page.getByLabel("Password").fill(password);
	await page.getByRole("button", { name: "Create account" }).click();
	await expectSignedInAs(page, email);

	await page.getByRole("button", { name: "Sign out" }).click();
	await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();

	await page.goto("/sign-in");
	await page.getByLabel("Email").fill(email);
	await page.getByLabel("Password").fill(password);
	await page.getByRole("button", { name: "Sign in" }).click();
	await expectSignedInAs(page, email);
});

test("auth_wrong_password_shows_an_error", async ({ page }) => {
	await page.goto("/sign-in");
	await page
		.getByLabel("Email")
		.fill(`nobody-${crypto.randomUUID()}@example.com`);
	await page.getByLabel("Password").fill("not-the-password");
	await page.getByRole("button", { name: "Sign in" }).click();
	await expect(page.getByRole("alert")).toBeVisible();
});
