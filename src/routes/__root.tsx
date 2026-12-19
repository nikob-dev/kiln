import {
	createRootRoute,
	HeadContent,
	Link,
	Scripts,
	useHydrated,
	useRouter,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import { authClient } from "#/lib/auth-client";
import { getSession } from "#/server/session";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
	// Every page gets `session` in its route context (null when signed out).
	beforeLoad: async () => ({ session: await getSession() }),
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{ name: "viewport", content: "width=device-width, initial-scale=1" },
			{ title: "kiln" },
		],
		links: [{ rel: "stylesheet", href: appCss }],
	}),
	shellComponent: RootDocument,
});

function RootDocument({ children }: { children: ReactNode }) {
	return (
		<html lang="en">
			<head>
				<HeadContent />
			</head>
			<body>
				<Nav />
				<main>{children}</main>
				<Scripts />
			</body>
		</html>
	);
}

function Nav() {
	const { session } = Route.useRouteContext();
	const router = useRouter();
	const hydrated = useHydrated();

	async function signOut() {
		await authClient.signOut();
		await router.invalidate();
		await router.navigate({ to: "/" });
	}

	return (
		<nav>
			<Link to="/">Home</Link>
			{session ? (
				<>
					<Link to="/notes">Notes</Link>
					<span data-testid="signed-in-as">{session.user.email}</span>
					<button type="button" onClick={signOut} disabled={!hydrated}>
						Sign out
					</button>
				</>
			) : (
				<>
					<Link to="/sign-in">Sign in</Link>
					<Link to="/sign-up">Sign up</Link>
				</>
			)}
		</nav>
	);
}
