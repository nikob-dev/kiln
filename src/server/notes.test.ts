import { describe, expect, test } from "bun:test";
import { MAX_NOTE_LENGTH, noteInput } from "#/lib/note-input";
import { api } from "./api";
import { createNote, listPublishedNotes, setNotePublished } from "./notes";
import { signUp, signUpVerified, userId, withSiteOwner } from "./testing";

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

describe("published notes", () => {
	test("published_notes_list_returns_only_the_owners_published_notes_newest_first", async () => {
		const owner = await signUpVerified();
		const other = await signUp();
		const ownerId = await userId(owner);
		const otherId = await userId(other);
		const first = await createNote(ownerId, { body: "first published" });
		const second = await createNote(ownerId, { body: "second published" });
		await createNote(ownerId, { body: "still a draft" });
		const othersNote = await createNote(otherId, { body: "not the owner's" });
		await setNotePublished(ownerId, first.id, true);
		await setNotePublished(ownerId, second.id, true);
		await setNotePublished(otherId, othersNote.id, true);

		await withSiteOwner(owner.email, async () => {
			const published = await listPublishedNotes(10);
			expect(published.map((note) => note.body)).toEqual([
				"second published",
				"first published",
			]);
		});
	});

	test("published_notes_list_with_owner_unset_returns_empty", async () => {
		const owner = await signUpVerified();
		const ownerId = await userId(owner);
		const created = await createNote(ownerId, { body: "published" });
		await setNotePublished(ownerId, created.id, true);

		await withSiteOwner(undefined, async () => {
			expect(await listPublishedNotes(10)).toEqual([]);
		});
	});

	test("published_notes_unpublish_removes_the_note_from_the_list", async () => {
		const owner = await signUpVerified();
		const ownerId = await userId(owner);
		const created = await createNote(ownerId, { body: "briefly public" });
		await setNotePublished(ownerId, created.id, true);
		const unpublished = await setNotePublished(ownerId, created.id, false);
		expect(unpublished?.publishedAt).toBeNull();

		await withSiteOwner(owner.email, async () => {
			expect(await listPublishedNotes(10)).toEqual([]);
		});
	});

	test("published_notes_republish_keeps_the_original_date", async () => {
		const owner = await signUpVerified();
		const ownerId = await userId(owner);
		const created = await createNote(ownerId, { body: "published twice" });
		const first = await setNotePublished(ownerId, created.id, true);
		const again = await setNotePublished(ownerId, created.id, true);
		expect(first?.publishedAt).toBeInstanceOf(Date);
		expect(again?.publishedAt).toEqual(first?.publishedAt ?? null);
	});

	test("published_notes_set_on_someone_elses_note_returns_null_and_changes_nothing", async () => {
		const owner = await signUpVerified();
		const intruder = await signUp();
		const ownerId = await userId(owner);
		const created = await createNote(ownerId, { body: "mine" });

		expect(
			await setNotePublished(await userId(intruder), created.id, true),
		).toBeNull();
		await withSiteOwner(owner.email, async () => {
			expect(await listPublishedNotes(10)).toEqual([]);
		});
	});
});

async function patchPublish(
	cookie: string,
	id: string,
	body: unknown,
): Promise<Response> {
	return await api.request(`/api/notes/${id}/publish`, {
		method: "PATCH",
		headers: { "content-type": "application/json", cookie },
		body: JSON.stringify(body),
	});
}

async function createViaApi(cookie: string, body: string): Promise<NoteJson> {
	const response = await postNote(cookie, { body });
	expect(response.status).toBe(201);
	return ((await response.json()) as { note: NoteJson }).note;
}

async function listPublic(): Promise<NoteJson[]> {
	const response = await api.request("/api/published");
	expect(response.status).toBe(200);
	return ((await response.json()) as { notes: NoteJson[] }).notes;
}

describe("publish api", () => {
	test("publish_without_a_session_returns_401", async () => {
		const response = await patchPublish("", crypto.randomUUID(), {
			published: true,
		});
		expect(response.status).toBe(401);
	});

	test("publish_by_the_owner_returns_200_and_shows_publicly", async () => {
		const owner = await signUpVerified();
		const created = await createViaApi(owner.cookie, "hello, world");

		await withSiteOwner(owner.email, async () => {
			const response = await patchPublish(owner.cookie, created.id, {
				published: true,
			});
			expect(response.status).toBe(200);
			const { note } = (await response.json()) as {
				note: NoteJson & { publishedAt: string | null };
			};
			expect(note.id).toBe(created.id);
			expect(note.publishedAt).not.toBeNull();
			expect((await listPublic()).map((n) => n.id)).toEqual([created.id]);

			const off = await patchPublish(owner.cookie, created.id, {
				published: false,
			});
			expect(off.status).toBe(200);
			expect(await listPublic()).toEqual([]);
		});
	});

	test("publish_by_a_non_owner_returns_403_and_stays_private", async () => {
		const owner = await signUpVerified();
		const other = await signUp();
		const created = await createViaApi(other.cookie, "not for the site");

		await withSiteOwner(owner.email, async () => {
			const response = await patchPublish(other.cookie, created.id, {
				published: true,
			});
			expect(response.status).toBe(403);
			expect(await listPublic()).toEqual([]);
		});
	});

	test("publish_someone_elses_note_returns_404", async () => {
		const owner = await signUpVerified();
		const other = await signUp();
		const created = await createViaApi(other.cookie, "someone else's");

		await withSiteOwner(owner.email, async () => {
			const response = await patchPublish(owner.cookie, created.id, {
				published: true,
			});
			expect(response.status).toBe(404);
		});
	});

	test("publish_with_a_malformed_id_returns_404", async () => {
		const owner = await signUpVerified();
		await withSiteOwner(owner.email, async () => {
			const response = await patchPublish(owner.cookie, "not-a-uuid", {
				published: true,
			});
			expect(response.status).toBe(404);
		});
	});

	test("publish_with_an_invalid_body_returns_400", async () => {
		const owner = await signUpVerified();
		const created = await createViaApi(owner.cookie, "draft");
		await withSiteOwner(owner.email, async () => {
			const response = await patchPublish(owner.cookie, created.id, {
				published: "yes",
			});
			expect(response.status).toBe(400);
		});
	});

	test("published_list_shows_neither_drafts_nor_non_owner_notes", async () => {
		const owner = await signUpVerified();
		const other = await signUp();
		await createViaApi(owner.cookie, "owner's draft");
		const othersNote = await createViaApi(other.cookie, "other's note");
		// Publish other's note directly: the API would refuse them with 403.
		await setNotePublished(await userId(other), othersNote.id, true);

		await withSiteOwner(owner.email, async () => {
			expect(await listPublic()).toEqual([]);
		});
	});

	test("published_list_with_owner_unset_returns_empty", async () => {
		const owner = await signUpVerified();
		const created = await createViaApi(owner.cookie, "was public");
		await setNotePublished(await userId(owner), created.id, true);

		await withSiteOwner(undefined, async () => {
			expect(await listPublic()).toEqual([]);
		});
	});
});

describe("site owner", () => {
	test("site_owner_unverified_email_gets_403_and_nothing_is_public", async () => {
		// Sign-up is open: whoever registers the owner's address first must not own the site.
		const impostor = await signUp();
		const created = await createViaApi(impostor.cookie, "not really Niko");
		await setNotePublished(await userId(impostor), created.id, true);

		await withSiteOwner(impostor.email, async () => {
			const response = await patchPublish(impostor.cookie, created.id, {
				published: false,
			});
			expect(response.status).toBe(403);
			expect(await listPublic()).toEqual([]);
		});
	});
});
