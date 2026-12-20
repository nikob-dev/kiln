import { z } from "zod";

// Shared by the API (validation) and the page (maxLength). Keep this file free of
// server imports: anything a page imports ships to the browser.
export const MAX_NOTE_LENGTH = 2000;

export const noteInput = z.object({
	body: z
		.string()
		.trim()
		.min(1, "Note is empty")
		.max(
			MAX_NOTE_LENGTH,
			`Note is too long (${MAX_NOTE_LENGTH} characters max)`,
		),
});

export type NoteInput = z.infer<typeof noteInput>;

export const publishInput = z.object({ published: z.boolean() });

export type PublishInput = z.infer<typeof publishInput>;
