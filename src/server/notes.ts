import { and, desc, eq, isNotNull, sql } from "drizzle-orm";
import type { NoteInput } from "#/lib/note-input";
import { db } from "./db";
import { env } from "./env";
import { note, user } from "./schema";

export interface Note {
	id: string;
	body: string;
	createdAt: Date;
	publishedAt: Date | null;
}

const noteColumns = {
	id: note.id,
	body: note.body,
	createdAt: note.createdAt,
	publishedAt: note.publishedAt,
};

// The owner is SITE_OWNER_EMAIL, and only once that address is verified: sign-up is
// open, so an unverified match could be anyone who typed the address first.
// Read at call time, not import time, so tests can set it per case.
export function isSiteOwner(account: {
	email: string;
	emailVerified: boolean;
}): boolean {
	const owner = env.SITE_OWNER_EMAIL;
	return (
		owner !== undefined &&
		account.emailVerified &&
		account.email.toLowerCase() === owner
	);
}

export async function listNotes(userId: string): Promise<Note[]> {
	return db
		.select(noteColumns)
		.from(note)
		.where(eq(note.userId, userId))
		.orderBy(desc(note.createdAt))
		.limit(50);
}

export async function createNote(
	userId: string,
	input: NoteInput,
): Promise<Note> {
	const [created] = await db
		.insert(note)
		.values({ userId, body: input.body })
		.returning(noteColumns);
	if (!created) throw new Error("insert into note returned no row");
	return created;
}

// The public writing list: the site owner's published notes, newest first.
export async function listPublishedNotes(limit: number): Promise<Note[]> {
	const owner = env.SITE_OWNER_EMAIL;
	if (!owner) return [];
	return db
		.select(noteColumns)
		.from(note)
		.innerJoin(user, eq(user.id, note.userId))
		.where(
			and(
				eq(sql`lower(${user.email})`, owner),
				eq(user.emailVerified, true),
				isNotNull(note.publishedAt),
			),
		)
		.orderBy(desc(note.publishedAt))
		.limit(limit);
}

// Returns null when the note doesn't exist or isn't this user's. Publishing again
// keeps the original date, so a repeated click doesn't reorder the writing list.
export async function setNotePublished(
	userId: string,
	noteId: string,
	published: boolean,
): Promise<Note | null> {
	const [updated] = await db
		.update(note)
		.set({
			publishedAt: published ? sql`coalesce(${note.publishedAt}, now())` : null,
		})
		.where(and(eq(note.id, noteId), eq(note.userId, userId)))
		.returning(noteColumns);
	return updated ?? null;
}
