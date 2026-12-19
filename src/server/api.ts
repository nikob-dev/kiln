import { Hono } from "hono";
import { noteInput } from "#/lib/note-input";
import { auth } from "./auth";
import { sql } from "./db";
import { createNote, listNotes } from "./notes";

type SessionUser = typeof auth.$Infer.Session.user;

interface SignedInEnv {
	Variables: { user: SessionUser };
}

// Every /api/* request lands here (see src/routes/api/$.ts). Pages stay in TanStack Start.
export const api = new Hono().basePath("/api");

api.get("/health", async (c) => {
	await sql`SELECT 1`;
	return c.json({ status: "ok" });
});

api.on(["GET", "POST"], "/auth/*", (c) => auth.handler(c.req.raw));

const notes = new Hono<SignedInEnv>();

notes.use(async (c, next) => {
	const session = await auth.api.getSession({ headers: c.req.raw.headers });
	if (!session) return c.json({ error: "Sign in first" }, 401);
	c.set("user", session.user);
	await next();
});

notes.get("/", async (c) =>
	c.json({ notes: await listNotes(c.get("user").id) }),
);

notes.post("/", async (c) => {
	let raw: unknown;
	try {
		raw = await c.req.json();
	} catch {
		return c.json({ error: "Body must be JSON" }, 400);
	}
	const parsed = noteInput.safeParse(raw);
	if (!parsed.success) {
		const message = parsed.error.issues
			.map((issue) => issue.message)
			.join("; ");
		return c.json({ error: message }, 400);
	}
	const created = await createNote(c.get("user").id, parsed.data);
	return c.json({ note: created }, 201);
});

// Mount after the sub-app is complete: route() copies the routes that exist at call time.
api.route("/notes", notes);
