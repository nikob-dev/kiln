import { createServerFn } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";
import { z } from "zod";
import { auth } from "./auth";
import { isSiteOwner, listNotes, listPublishedNotes } from "./notes";

// For page loaders: reads the DB directly on the server, no HTTP round trip to /api.
// isOwner tells the page whether to show Publish buttons; the client never compares emails.
export const getMyNotes = createServerFn({ method: "GET" }).handler(
	async () => {
		const session = await auth.api.getSession({ headers: getRequestHeaders() });
		if (!session) throw new Error("getMyNotes called without a session");
		return {
			notes: await listNotes(session.user.id),
			isOwner: isSiteOwner(session.user.email),
		};
	},
);

// Public: the site owner's published notes, newest first.
export const getPublishedNotes = createServerFn({ method: "GET" })
	.validator(z.object({ limit: z.number().int().min(1).max(50) }))
	.handler(async ({ data }) => listPublishedNotes(data.limit));
