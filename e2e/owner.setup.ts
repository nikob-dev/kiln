import { expect, test as setup } from "@playwright/test";
import postgres from "postgres";
import { password } from "./helpers";

// Creates the run's site owner once, before the E2E tests, and verifies their email the
// way clicking the link would. Idempotent, so a retry never trips on "user exists".
setup("site owner exists and is verified", async ({ request, baseURL }) => {
	const email = process.env.E2E_SITE_OWNER_EMAIL;
	const databaseUrl = process.env.DATABASE_URL;
	if (!email || !databaseUrl) {
		throw new Error("E2E needs E2E_SITE_OWNER_EMAIL and DATABASE_URL");
	}
	const signUp = await request.post("/api/auth/sign-up/email", {
		headers: { origin: baseURL ?? "" },
		data: { name: "Site Owner", email, password },
	});
	// 422 means an earlier attempt of this run already created the owner.
	expect([200, 422]).toContain(signUp.status());

	const sql = postgres(databaseUrl, { max: 1 });
	try {
		const verified =
			await sql`UPDATE "user" SET email_verified = true WHERE email = ${email} RETURNING id`;
		expect(verified).toHaveLength(1);
	} finally {
		await sql.end();
	}
});
