// The personal page's content. Shared by pages on both sides, so keep it free of
// server imports. A link whose href is "TODO" renders as "(coming soon)".
export type SiteLink = { label: string; href: string };

export const site = {
	name: "Niko Bussey",
	tagline: "Data engineer building systems that hold up.",
	location: "West Palm Beach, FL",
	bio: [
		"I build data pipelines that people can trust at 3 a.m.: Postgres underneath, dbt for the models, Airflow keeping the schedule honest. I care about the boring parts, like idempotent loads, clear lineage and alerts that mean something, because that is where systems quietly fail.",
		"Lately I am learning Go and digging into distributed systems, and I am getting fluent in fullstack TypeScript by shipping small things end to end, this site included.",
		"I am especially interested in civic tech: public data that is easy to find, tools that make local government more legible, and infrastructure that serves people who never think about it.",
	],
	links: [
		{ label: "GitHub", href: "https://github.com/nikob-dev" },
		{ label: "LinkedIn", href: "TODO" },
		{ label: "Bluesky", href: "TODO" },
		{ label: "Email", href: "TODO" },
	] satisfies SiteLink[],
} as const;

export function isPendingLink(link: SiteLink): boolean {
	return link.href === "TODO";
}
