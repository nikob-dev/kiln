import { describe, expect, test } from "bun:test";
import { MAX_NOTE_LENGTH, noteInput } from "#/lib/note-input";
import { api } from "./api";
import { signUp } from "./testing";

interface NoteJson {
	id: string;
	body: string;
	createdAt: string;
}

async function postNote(cookie: string, body: unknown): Promise<Response> {
	return await api.request("/api/notes", {
		method: "POST",
		headers: { "content-type": "application/json", cookie },
		body: JSON.stringify(body),
	});
}

async function listNotes(cookie: string): Promise<NoteJson[]> {
	const response = await api.request("/api/notes", { headers: { cookie } });
	expect(response.status).toBe(200);
	return ((await response.json()) as { notes: NoteJson[] }).notes;
}

describe("noteInput", () => {
	test("note_input_trims_the_body", () => {
		expect(noteInput.parse({ body: "  hello  " })).toEqual({ body: "hello" });
	});

	test("note_input_rejects_a_blank_body", () => {
		expect(noteInput.safeParse({ body: "   " }).success).toBe(false);
	});

	test("note_input_rejects_a_body_over_the_limit", () => {
		const body = "x".repeat(MAX_NOTE_LENGTH + 1);
		expect(noteInput.safeParse({ body }).success).toBe(false);
	});

	test("note_input_rejects_a_missing_body", () => {
		expect(noteInput.safeParse({}).success).toBe(false);
	});
});

describe("notes api", () => {
	test("notes_list_without_a_session_returns_401", async () => {
		const response = await api.request("/api/notes");
		expect(response.status).toBe(401);
	});

	test("notes_create_without_a_session_returns_401", async () => {
		const response = await postNote("", { body: "hello" });
		expect(response.status).toBe(401);
	});

	test("notes_create_then_list_returns_newest_first", async () => {
		const { cookie } = await signUp();
		expect((await postNote(cookie, { body: "first" })).status).toBe(201);
		expect((await postNote(cookie, { body: "second" })).status).toBe(201);

		const notes = await listNotes(cookie);
		expect(notes.map((note) => note.body)).toEqual(["second", "first"]);
	});

	test("notes_create_with_an_invalid_body_returns_400_and_writes_nothing", async () => {
		const { cookie } = await signUp();
		const response = await postNote(cookie, { body: "   " });
		expect(response.status).toBe(400);
		expect(((await response.json()) as { error: string }).error).toBe(
			"Note is empty",
		);
		expect(await listNotes(cookie)).toEqual([]);
	});

	test("notes_create_with_non_json_returns_400", async () => {
		const { cookie } = await signUp();
		const response = await api.request("/api/notes", {
			method: "POST",
			headers: { "content-type": "application/json", cookie },
			body: "not json",
		});
		expect(response.status).toBe(400);
	});

	test("notes_are_visible_only_to_their_owner", async () => {
		const alice = await signUp();
		const bob = await signUp();
		await postNote(alice.cookie, { body: "alice's note" });

		expect(await listNotes(bob.cookie)).toEqual([]);
		expect((await listNotes(alice.cookie)).map((note) => note.body)).toEqual([
			"alice's note",
		]);
	});
});
