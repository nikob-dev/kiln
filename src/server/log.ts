import * as Sentry from "@sentry/tanstackstart-react";

type Level = "info" | "warn" | "error";
type Fields = Record<string, unknown>;

// One JSON object per line on stdout: Fly's log stream and `fly logs` read it as-is.
// Sentry also gets a copy when it is enabled (deployed environments only).
export function log(level: Level, event: string, fields: Fields = {}): void {
	if (process.env.NODE_ENV === "test") return;
	const line = { time: new Date().toISOString(), level, event, ...fields };
	const write = level === "error" ? console.error : console.log;
	write(JSON.stringify(line));
	Sentry.logger[level](event, fields);
}
