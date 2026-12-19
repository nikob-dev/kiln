// Shared by the browser and server Sentry setup. The DSN is public by design: it only
// lets clients send events, and it ships in the browser bundle anyway.
export const SENTRY_DSN = "";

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
