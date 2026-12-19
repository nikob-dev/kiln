import { createServerFn } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";
import { auth } from "./auth";
import { listNotes } from "./notes";

// For page loaders: reads the DB directly on the server, no HTTP round trip to /api.
export const getMyNotes = createServerFn({ method: "GET" }).handler(
	async () => {
		const session = await auth.api.getSession({ headers: getRequestHeaders() });
		if (!session) throw new Error("getMyNotes called without a session");
		return listNotes(session.user.id);
	},
);
