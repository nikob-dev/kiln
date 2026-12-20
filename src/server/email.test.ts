import { describe, expect, mock, test } from "bun:test";
import { createEmailSender, emailSentFields } from "./email";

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

	test("email_sent_log_omits_the_address", () => {
		const fields = emailSentFields("someone@example.com", "msg_123");

		expect(fields).toEqual({ toDomain: "example.com", id: "msg_123" });
		expect(JSON.stringify(fields)).not.toContain("someone");
	});
});
