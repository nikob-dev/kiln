// Static content shared by the three design mockups (/design/1-3). Nothing here
// touches the live site; the pick's copy moves to src/lib/site.ts in Round B.
export type MockLink = { label: string; href: string };

export const name = "Niko Bussey";
export const role = "Data engineer";
export const location = "West Palm Beach, FL";

export const bio = [
	"I'm a data engineer in West Palm Beach, Florida, about four years in. I build pipelines and data models with Postgres, dbt, Airflow and Docker. The part I like best is making them dependable: a load you can rerun without doubling rows, and a failure that tells you where it happened.",
	"On my own time I'm learning Go and distributed systems, and building fullstack TypeScript apps end to end, this site included. I'm drawn to civic tech: public data that people can find, check and use.",
];

export const focus = {
	work: ["Postgres", "dbt", "Airflow", "Docker"],
	learning: ["Go", "Distributed systems", "Fullstack TypeScript"],
};

export type Project = {
	name: string;
	line: string;
	stack: string[];
	repo: string;
	live?: string;
	status: "Live" | "Shipped" | "In progress";
};

const repo = (name: string) => `https://github.com/nikob-dev/${name}`;

export const projects: Project[] = [
	{
		name: "kiln",
		line: "This site. A reference web app with CI, gated staging-to-prod deploys, Sentry and weekly backups.",
		stack: [
			"TanStack Start",
			"Hono",
			"better-auth",
			"Drizzle",
			"Bun",
			"Postgres on Neon",
			"Fly.io",
		],
		repo: repo("kiln"),
		status: "Live",
	},
	{
		name: "alignment-through-games",
		line: "A 12-month learning path on how AI agents learn rules and pursue goals, and on the alignment control problem, taught through games.",
		stack: ["Curriculum", "GitHub Pages"],
		repo: repo("alignment-through-games"),
		live: "https://nikob-dev.github.io/alignment-through-games/",
		status: "Live",
	},
	{
		name: "speedreader",
		line: "A Chrome extension for RSVP speed reading: one word at a time, at the pace you set.",
		stack: ["Chrome extension", "Manifest V3"],
		repo: repo("speedreader"),
		status: "Shipped",
	},
	{
		name: "spanish-app",
		line: "Spanish for English speakers, built around the grammar they lack, with phonetics from lesson one and regional dialects.",
		stack: ["Language learning"],
		repo: repo("spanish-app"),
		status: "In progress",
	},
];

export const links: MockLink[] = [
	{ label: "GitHub", href: "https://github.com/nikob-dev" },
	{ label: "LinkedIn", href: "TODO" },
	{ label: "Bluesky", href: "TODO" },
	{ label: "Email", href: "TODO" },
];

export const isPending = (link: MockLink) => link.href === "TODO";

export const sampleNotes = [
	{
		id: "n1",
		body: "Backfills should be boring. If a rerun changes the answer, the job was never idempotent.",
		published: true,
		date: "Dec 18",
	},
	{
		id: "n2",
		body: "Read up on Raft leader election; write down the failure cases before the happy path.",
		published: false,
		date: "Dec 12",
	},
	{
		id: "n3",
		body: "Spanish app: teach ser vs. estar with places, not rules.",
		published: false,
		date: "Dec 03",
	},
];

export const year = 2026;
