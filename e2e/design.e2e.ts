import { expect, test } from "@playwright/test";

for (const n of [1, 2, 3]) {
	test(`design_mockup_${n}_renders_name_with_noindex`, async ({ page }) => {
		const response = await page.goto(`/design/${n}`);
		expect(response?.status()).toBe(200);
		await expect(
			page.getByRole("heading", { level: 1, name: "Niko Bussey" }),
		).toBeVisible();
		await expect(page.getByText(`Direction ${n}:`)).toBeVisible();
		await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
			"content",
			"noindex",
		);
	});
}
