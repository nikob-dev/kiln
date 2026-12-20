// Shared by the home page and /writing. No server imports: this ships to the browser.
export interface PublishedNote {
	id: string;
	body: string;
	publishedAt: Date | null;
}

// UTC and fixed format, so server and browser render the same text (no hydration mismatch).
export function formatDate(date: Date): string {
	return date.toISOString().slice(0, 10);
}

export function PublishedNotes({
	notes,
	label,
}: {
	notes: PublishedNote[];
	label: string;
}) {
	if (notes.length === 0) {
		return <p className="empty">Nothing published yet.</p>;
	}
	return (
		<ol className="writing" aria-label={label}>
			{notes.map((note) => (
				<li key={note.id}>
					{note.publishedAt && (
						<time className="mono" dateTime={note.publishedAt.toISOString()}>
							{formatDate(note.publishedAt)}
						</time>
					)}
					<p className="note-body">{note.body}</p>
				</li>
			))}
		</ol>
	);
}
