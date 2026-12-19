import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
	const { session } = Route.useRouteContext();
	return (
		<>
			<h1>kiln</h1>
			<p>
				{session
					? `Welcome back, ${session.user.name}.`
					: "Sign up or sign in to get started."}
			</p>
		</>
	);
}
