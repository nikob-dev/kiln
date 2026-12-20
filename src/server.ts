import { wrapFetchWithSentry } from "@sentry/tanstackstart-react";
import handler, { createServerEntry } from "@tanstack/react-start/server-entry";

// Same as TanStack's default server entry, wrapped so every request is traced and
// errors outside Hono (SSR, server functions) reach Sentry.
export default createServerEntry(
	wrapFetchWithSentry({
		fetch(request, opts) {
			return handler.fetch(request, opts);
		},
	}),
);
