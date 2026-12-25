import {
	createRootRoute,
	HeadContent,
	Link,
	Scripts,
	useHydrated,
	useMatches,
	useRouter,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import { authClient } from "#/lib/auth-client";
import { site } from "#/lib/site";
import { SiteLinks } from "#/lib/site-links";
import { getSession } from "#/server/session";
import appCss from "../styles.css?url";

export const Route = createRootRoute({
	// Every page gets `session` in its route context (null when signed out).
	beforeLoad: async () => ({ session: await getSession() }),
	head: ({ matches }) => ({
		meta: [
			{ charSet: "utf-8" },
			{ name: "viewport", content: "width=device-width, initial-scale=1" },
			{ title: site.name },
			{ name: "description", content: site.tagline },
		],
		// Bare pages (the design mockups) bring their own styles.
		links: isBare(matches) ? [] : [{ rel: "stylesheet", href: appCss }],
	}),
	shellComponent: RootDocument,
});

function isBare(matches: { staticData: { bare?: boolean } }[]) {
	return matches.some((match) => match.staticData.bare);
}

function RootDocument({ children }: { children: ReactNode }) {
	const bare = isBare(useMatches());
	if (bare) {
		return (
			<html lang="en">
				<head>
					<HeadContent />
				</head>
				<body>
					{children}
					<Scripts />
				</body>
			</html>
		);
	}
	return (
		<html lang="en">
			<head>
				<HeadContent />
			</head>
			<body>
				<header className="site-header">
					<Nav />
				</header>
				<main>{children}</main>
				<Footer />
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
		<nav aria-label="Main">
			<Link to="/" className="brand">
				{site.name}
			</Link>
			<Link to="/writing">Writing</Link>
			{session && (
				<>
					<Link to="/notes">Notes</Link>
					<button
						type="button"
						className="link-button"
						onClick={signOut}
						disabled={!hydrated}
					>
						Sign out
					</button>
				</>
			)}
		</nav>
	);
}

// Sign-in stays reachable for the owner, just out of the main nav.
function Footer() {
	const { session } = Route.useRouteContext();
	return (
		<footer className="site-footer">
			<div>
				{/* Server and browser can disagree on the year around New Year; either is fine. */}
				<p className="mono" suppressHydrationWarning>
					© {new Date().getUTCFullYear()} {site.name}
				</p>
				<SiteLinks label="Footer links" />
				{!session && (
					<Link to="/sign-in" className="sign-in">
						Sign in
					</Link>
				)}
			</div>
		</footer>
	);
}
