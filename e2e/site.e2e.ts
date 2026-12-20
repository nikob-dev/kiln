import { expect, test } from "@playwright/test";
import { signIn, signUp } from "./helpers";

const ownerEmail = process.env.E2E_SITE_OWNER_EMAIL;

test("site_home_signed_out_shows_name_about_writing_and_links", async ({
	page,
}) => {
	await page.goto("/");
	await expect(
		page.getByRole("heading", { level: 1, name: "Niko Bussey" }),
	).toBeVisible();
	for (const name of ["About", "Writing", "Links"]) {
		await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
	}
	await expect(
		page.getByRole("link", { name: "GitHub" }).first(),
	).toHaveAttribute("href", "https://github.com/nikob-dev");
	await expect(page.getByRole("button", { name: "Sign out" })).toHaveCount(0);
	await expect(page.getByRole("link", { name: "Notes" })).toHaveCount(0);
});

test("site_owner_publish_shows_on_writing_and_home_then_unpublish_removes_it", async ({
	page,
}) => {
	if (!ownerEmail)
		throw new Error("E2E_SITE_OWNER_EMAIL is set by playwright.config.ts");
	await signIn(page, ownerEmail);
	const body = `Published from E2E ${crypto.randomUUID().slice(0, 8)}`;

	await page.getByRole("link", { name: "Notes" }).click();
	await page.getByLabel("New note").fill(body);
	await page.getByRole("button", { name: "Add note" }).click();
	const note = page
		.getByRole("list", { name: "Your notes" })
		.getByRole("listitem")
		.filter({ hasText: body });
	await note.getByRole("button", { name: "Publish" }).click();
	await expect(note.getByRole("button", { name: "Unpublish" })).toBeVisible();

	await page.goto("/writing");
	await expect(
		page.getByRole("list", { name: "All writing" }).getByText(body),
	).toBeVisible();
	await page.goto("/");
	await expect(
		page.getByRole("list", { name: "Latest writing" }).getByText(body),
	).toBeVisible();

	await page.goto("/notes");
	await note.getByRole("button", { name: "Unpublish" }).click();
	await expect(note.getByRole("button", { name: "Publish" })).toBeVisible();

	await page.goto("/writing");
	await expect(page.getByText(body)).toHaveCount(0);
	await page.goto("/");
	await expect(page.getByText(body)).toHaveCount(0);
});

test("site_non_owner_sees_no_publish_button", async ({ page }) => {
	await signUp(page);
	await page.getByRole("link", { name: "Notes" }).click();
	await page.getByLabel("New note").fill("just mine");
	await page.getByRole("button", { name: "Add note" }).click();
	await expect(
		page.getByRole("list", { name: "Your notes" }).getByText("just mine"),
	).toBeVisible();
	await expect(page.getByRole("button", { name: "Publish" })).toHaveCount(0);
});
