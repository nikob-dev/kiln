// Shared by the browser and server Sentry setup. The DSN is public by design: it only
// lets clients send events, and it ships in the browser bundle anyway.
// Typed as string so sentryEnabled's empty-DSN kill switch still type-checks.
export const SENTRY_DSN: string =
	"https://304069d9febf533e679c6de6f40b24ff@o4512630977069056.ingest.us.sentry.io/4512631006363649";

export type AppEnv = "local" | "staging" | "production";

// The browser has no env vars at runtime, so it infers the environment from the host.
export function appEnvForHost(hostname: string): AppEnv {
	if (hostname === "kiln.smelterlab.com") return "production";
	if (hostname === "kiln-staging.fly.dev") return "staging";
	return "local";
}

// Sentry stays off locally and in CI: only deployed environments report.
export function sentryEnabled(appEnv: AppEnv): boolean {
	return SENTRY_DSN !== "" && appEnv !== "local";
}

// SDK v11 collects cookies, headers, query params and every request/response body by
// default. Sign-in bodies carry passwords and cookies carry sessions, so collection is
// off: Sentry gets the error, stack, route and status, never user data.
export const sentryDataCollection = {
	userInfo: false,
	cookies: false,
	httpHeaders: false,
	httpBodies: [],
	urlQueryParams: false,
};
