import * as Sentry from "@sentry/tanstackstart-react";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "./db";
import { sendEmail } from "./email";
import { env } from "./env";
import { log } from "./log";
import * as schema from "./schema";

export const auth = betterAuth({
	baseURL: env.BETTER_AUTH_URL,
	secret: env.BETTER_AUTH_SECRET,
	basePath: "/api/auth",
	database: drizzleAdapter(db, { provider: "pg", schema }),
	emailAndPassword: { enabled: true },
	emailVerification: {
		// Sent on sign-up, but sign-in does not wait for it (requireEmailVerification stays off).
		sendOnSignUp: true,
		autoSignInAfterVerification: true,
		sendVerificationEmail: async ({ user, url }) => {
			try {
				await sendEmail({
					to: user.email,
					subject: "Confirm your email for kiln",
					text: `Hi ${user.name},\n\nConfirm your email address for kiln:\n${url}\n\nThis link expires in 1 hour.`,
				});
			} catch (error) {
				// A failed email must not fail the sign-up. It is reported, not swallowed.
				Sentry.captureException(error);
				log("error", "email.verification_failed", {
					userId: user.id,
					message: error instanceof Error ? error.message : String(error),
				});
			}
		},
	},
});
