import * as Sentry from "@sentry/tanstackstart-react";
import {
	createFileRoute,
	redirect,
	useHydrated,
	useRouter,
} from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
import { MAX_NOTE_LENGTH } from "#/lib/note-input";
import { site } from "#/lib/site";
import { getMyNotes } from "#/server/note-fns";

export const Route = createFileRoute("/notes")({
	beforeLoad: ({ context }) => {
		if (!context.session) throw redirect({ to: "/sign-in" });
	},
	loader: () => getMyNotes(),
	head: () => ({
		meta: [
			{ title: `Notes · ${site.name}` },
			{ name: "description", content: "Your private notes." },
		],
	}),
	component: Notes,
});

async function errorMessage(response: Response): Promise<string> {
	const body = (await response.json().catch(() => null)) as {
		error?: string;
	} | null;
	return body?.error ?? `Request failed (${response.status})`;
}

// UTC and fixed format, so server and browser render the same text (no hydration mismatch).
function formatTime(date: Date): string {
	return `${date.toISOString().slice(0, 16).replace("T", " ")} UTC`;
}

function Notes() {
	const { notes, isOwner } = Route.useLoaderData();
	const router = useRouter();
	const hydrated = useHydrated();
	const [error, setError] = useState<string | null>(null);
	const [pending, setPending] = useState(false);

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		const form = event.currentTarget;
		const body = String(new FormData(form).get("body") ?? "");
		setPending(true);
		try {
			const response = await fetch("/api/notes", {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ body }),
			});
			if (!response.ok) {
				setError(await errorMessage(response));
				return;
			}
			setError(null);
			form.reset();
			await router.invalidate();
		} catch (error) {
			// Offline or aborted: tell the user and report it, never fail silently.
			Sentry.captureException(error);
			setError("Couldn't reach the server. Try again.");
		} finally {
			setPending(false);
		}
	}

	async function togglePublished(id: string, published: boolean) {
		setPending(true);
		try {
			const response = await fetch(`/api/notes/${id}/publish`, {
				method: "PATCH",
				headers: { "content-type": "application/json" },
				body: JSON.stringify({ published }),
			});
			if (!response.ok) {
				setError(await errorMessage(response));
				return;
			}
			setError(null);
			await router.invalidate();
		} catch (error) {
			// Offline or aborted: tell the user and report it, never fail silently.
			Sentry.captureException(error);
			setError("Couldn't reach the server. Try again.");
		} finally {
			setPending(false);
		}
	}

	return (
		<>
			<h1>Notes</h1>
			<form method="post" onSubmit={handleSubmit}>
				<label>
					New note
					<textarea name="body" rows={3} maxLength={MAX_NOTE_LENGTH} required />
				</label>
				{error && <p role="alert">{error}</p>}
				<button type="submit" disabled={!hydrated || pending}>
					Add note
				</button>
			</form>
			{notes.length === 0 ? (
				<p>No notes yet.</p>
			) : (
				<ul className="notes-list" aria-label="Your notes">
					{notes.map((note) => (
						<li key={note.id}>
							<p className="note-body">{note.body}</p>
							<time dateTime={note.createdAt.toISOString()}>
								{formatTime(note.createdAt)}
								{note.publishedAt && (
									<span className="published">published</span>
								)}
							</time>
							{isOwner && (
								<button
									type="button"
									className="secondary"
									disabled={!hydrated || pending}
									onClick={() => togglePublished(note.id, !note.publishedAt)}
								>
									{note.publishedAt ? "Unpublish" : "Publish"}
								</button>
							)}
						</li>
					))}
				</ul>
			)}
		</>
	);
}
