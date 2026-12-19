import { describe, expect, mock, test } from "bun:test";
import { createEmailSender } from "./email";

describe("email", () => {
	test("email_without_an_api_key_goes_to_the_log_outbox", async () => {
		const logger = mock(() => {});
		const send = createEmailSender(
			undefined,
			"kiln <noreply@example.com>",
			logger,
		);
		const email = {
			to: "someone@example.com",
			subject: "Hi",
			text: "Link: https://example.com",
		};

		await send(email);

		expect(logger).toHaveBeenCalledTimes(1);
		expect(logger).toHaveBeenCalledWith("info", "email.outbox", email);
	});
});
