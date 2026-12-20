import { timingSafeEqual } from "node:crypto";
import * as Sentry from "@sentry/tanstackstart-react";
import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { z } from "zod";
import { noteInput, publishInput } from "#/lib/note-input";
import { auth } from "./auth";
import { sql } from "./db";
import { env } from "./env";
import { log } from "./log";
import {
	createNote,
	isSiteOwner,
	listNotes,
	listPublishedNotes,
	setNotePublished,
} from "./notes";

type SessionUser = typeof auth.$Infer.Session.user;

interface SignedInEnv {
	Variables: { user: SessionUser };
}

// Every /api/* request lands here (see src/routes/api/$.ts). Pages stay in TanStack Start.
export const api = new Hono().basePath("/api");

api.use(async (c, next) => {
	const started = performance.now();
	await next();
	log("info", "request", {
		method: c.req.method,
		path: c.req.path,
		status: c.res.status,
		ms: Math.round(performance.now() - started),
	});
});

// Hono catches handler errors itself, so this is where they reach Sentry.
api.onError((error, c) => {
	if (error instanceof HTTPException) return error.getResponse();
	Sentry.captureException(error);
	log("error", "request.error", {
		method: c.req.method,
		path: c.req.path,
		message: error.message,
	});
	return c.json({ error: "Internal server error" }, 500);
});

// Liveness: the process answers. No DB query, so frequent checks (Fly, Sentry uptime)
// never keep a scale-to-zero database awake.
api.get("/live", (c) => c.json({ status: "ok" }));

// Readiness: the database answers too. For CI and manual checks, not for frequent pings.
api.get("/health", async (c) => {
	await sql`SELECT 1`;
	return c.json({ status: "ok" });
});

api.on(["GET", "POST"], "/auth/*", (c) => auth.handler(c.req.raw));

function tokenMatches(
	given: string | undefined,
	expected: string | undefined,
): boolean {
	if (!given || !expected || given.length !== expected.length) return false;
	return timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}

// Throws on purpose, to prove error tracking end to end. Invisible (404) without the token.
api.get("/debug/error", (c) => {
	if (!tokenMatches(c.req.header("x-debug-token"), env.DEBUG_TOKEN)) {
		return c.notFound();
	}
	throw new Error(
		`Deliberate test error from /api/debug/error (${env.APP_ENV})`,
	);
});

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

const noteId = z.uuid();

// Only the site owner publishes: their published notes are the public writing list.
notes.patch("/:id/publish", async (c) => {
	const user = c.get("user");
	if (!isSiteOwner(user.email)) {
		return c.json({ error: "Only the site owner can publish" }, 403);
	}
	let raw: unknown;
	try {
		raw = await c.req.json();
	} catch {
		return c.json({ error: "Body must be JSON" }, 400);
	}
	const parsed = publishInput.safeParse(raw);
	if (!parsed.success) {
		return c.json({ error: "Body must be { published: boolean }" }, 400);
	}
	// A malformed id can't name one of their notes; Postgres would reject it anyway.
	const id = noteId.safeParse(c.req.param("id"));
	const updated = id.success
		? await setNotePublished(user.id, id.data, parsed.data.published)
		: null;
	if (!updated) return c.json({ error: "Note not found" }, 404);
	return c.json({ note: updated });
});

// Public: the site owner's published notes. Empty when SITE_OWNER_EMAIL is unset.
api.get("/published", async (c) =>
	c.json({ notes: await listPublishedNotes(50) }),
);

// Mount after the sub-app is complete: route() copies the routes that exist at call time.
api.route("/notes", notes);
