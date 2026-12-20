import { sentryTanstackStart } from "@sentry/tanstackstart-react/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

const config = defineConfig({
	resolve: { tsconfigPaths: true },
	plugins: [
		nitro({ rollupConfig: { external: [/^@sentry\//] } }),

		tanstackStart(),
		viteReact(),
		// Last, per Sentry's guide. No auth token, so no source map upload (a follow-up).
		// telemetry: false stops the plugin reporting its own usage to Sentry on every build.
		sentryTanstackStart({ telemetry: false }),
	],
});

export default config;
