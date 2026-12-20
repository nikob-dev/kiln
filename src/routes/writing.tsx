import { createFileRoute } from "@tanstack/react-router";
import { PublishedNotes } from "#/lib/published-notes";
import { site } from "#/lib/site";
import { getPublishedNotes } from "#/server/note-fns";

export const Route = createFileRoute("/writing")({
	loader: () => getPublishedNotes({ data: { limit: 50 } }),
	head: () => ({
		meta: [
			{ title: `Writing · ${site.name}` },
			{
				name: "description",
				content: `Notes and short writing by ${site.name}.`,
			},
		],
	}),
	component: Writing,
});

function Writing() {
	const notes = Route.useLoaderData();
	return (
		<>
			<h1>Writing</h1>
			<PublishedNotes notes={notes} label="All writing" />
		</>
	);
}
