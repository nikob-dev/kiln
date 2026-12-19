import { desc, eq } from "drizzle-orm";
import type { NoteInput } from "#/lib/note-input";
import { db } from "./db";
import { note } from "./schema";

export interface Note {
	id: string;
	body: string;
	createdAt: Date;
}

const noteColumns = { id: note.id, body: note.body, createdAt: note.createdAt };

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
