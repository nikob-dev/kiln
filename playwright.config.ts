import { defineConfig, devices } from "@playwright/test";

const isCI = Boolean(process.env.CI);

// One site owner per run, so the owner's sign-up never collides with a previous run.
// Set before workers start, so they inherit it. e2e/owner.setup.ts creates and verifies
// the account; e2e/site.e2e.ts signs in with it.
process.env.E2E_SITE_OWNER_EMAIL ??= `e2e-owner-${crypto.randomUUID()}@example.com`;

export default defineConfig({
	testDir: "e2e",
	testMatch: "**/*.e2e.ts",
	fullyParallel: true,
	forbidOnly: isCI,
	retries: isCI ? 2 : 0,
	use: {
		baseURL: "http://localhost:3000",
		trace: "on-first-retry",
		screenshot: "only-on-failure",
	},
	projects: [
		{ name: "setup", testMatch: "owner.setup.ts" },
		{
			name: "chromium",
			use: { ...devices["Desktop Chrome"] },
			dependencies: ["setup"],
		},
	],
	webServer: {
		command: "bun run dev",
		url: "http://localhost:3000/api/health",
		// A dev server you started yourself won't have this owner: stop it before E2E.
		reuseExistingServer: !isCI,
		env: { ...process.env, SITE_OWNER_EMAIL: process.env.E2E_SITE_OWNER_EMAIL },
		timeout: 120_000,
	},
});
