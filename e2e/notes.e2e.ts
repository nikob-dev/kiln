import { expect, type Page, test } from "@playwright/test";

async function signUp(page: Page): Promise<string> {
	const email = `e2e-${crypto.randomUUID()}@example.com`;
	await page.goto("/sign-up");
	await page.getByLabel("Name").fill("E2E User");
	await page.getByLabel("Email").fill(email);
	await page.getByLabel("Password").fill("correct-horse-battery");
	await page.getByRole("button", { name: "Create account" }).click();
	await expect(page.getByTestId("signed-in-as")).toHaveText(email);
	return email;
}

test("notes_signed_out_visit_redirects_to_sign_in", async ({ page }) => {
	await page.goto("/notes");
	await expect(page).toHaveURL(/\/sign-in$/);
	await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
});

test("notes_new_note_appears_and_survives_a_reload", async ({ page }) => {
	await signUp(page);
	await page.getByRole("link", { name: "Notes" }).click();
	await expect(page.getByText("No notes yet.")).toBeVisible();

	const body = `Buy clay ${crypto.randomUUID().slice(0, 8)}`;
	await page.getByLabel("New note").fill(body);
	await page.getByRole("button", { name: "Add note" }).click();

	const list = page.getByRole("list", { name: "Your notes" });
	await expect(list.getByText(body)).toBeVisible();
	await expect(page.getByLabel("New note")).toHaveValue("");

	await page.reload();
	await expect(list.getByText(body)).toBeVisible();
});

test("notes_sign_out_then_visit_redirects_to_sign_in", async ({ page }) => {
	await signUp(page);
	await page.getByRole("button", { name: "Sign out" }).click();
	await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();
	await page.goto("/notes");
	await expect(page).toHaveURL(/\/sign-in$/);
});
