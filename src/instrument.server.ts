import * as Sentry from "@sentry/tanstackstart-react";
import {
	type AppEnv,
	SENTRY_DSN,
	sentryDataCollection,
	sentryEnabled,
} from "./lib/sentry";

// Loaded by Sentry's Nitro plugin when the production server starts (not in dev).
const appEnv = (process.env.APP_ENV ?? "local") as AppEnv;

Sentry.init({
	dsn: SENTRY_DSN,
	environment: appEnv,
	enabled: sentryEnabled(appEnv),
	tracesSampleRate: 0.1,
	dataCollection: sentryDataCollection,
});
