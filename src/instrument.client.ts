import * as Sentry from "@sentry/tanstackstart-react";
import {
	appEnvForHost,
	SENTRY_DSN,
	sentryDataCollection,
	sentryEnabled,
} from "./lib/sentry";

const appEnv = appEnvForHost(window.location.hostname);

Sentry.init({
	dsn: SENTRY_DSN,
	environment: appEnv,
	enabled: sentryEnabled(appEnv),
	tracesSampleRate: 0.1,
	dataCollection: sentryDataCollection,
});
