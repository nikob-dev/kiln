import { Resend } from "resend";
import { env } from "./env";
import { log } from "./log";

export interface Email {
	to: string;
	subject: string;
	text: string;
}

export type SendEmail = (email: Email) => Promise<void>;
type Logger = typeof log;

// What a sent email may put in logs (and so in Sentry): never the address itself.
// The Resend id finds the full message, recipient included, in the Resend dashboard.
export function emailSentFields(to: string, id: string | undefined) {
	return { toDomain: to.split("@").at(-1) ?? "", id };
}

// Without an API key (local, CI) emails go to the log instead of the network, so
// sign-up works offline and the verification link is still readable.
export function createEmailSender(
	apiKey: string | undefined,
	from: string,
	logger: Logger = log,
): SendEmail {
	if (!apiKey) {
		return async (email) => logger("info", "email.outbox", { ...email });
	}
	const resend = new Resend(apiKey);
	return async (email) => {
		const { data, error } = await resend.emails.send({ from, ...email });
		if (error) throw new Error(`Resend rejected the email: ${error.message}`);
		logger("info", "email.sent", emailSentFields(email.to, data?.id));
	};
}

export const sendEmail = createEmailSender(env.RESEND_API_KEY, env.EMAIL_FROM);
