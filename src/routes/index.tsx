import { createFileRoute, Link } from "@tanstack/react-router";
import { PublishedNotes } from "#/lib/published-notes";
import { site } from "#/lib/site";
import { SiteLinks } from "#/lib/site-links";
import { getPublishedNotes } from "#/server/note-fns";

export const Route = createFileRoute("/")({
	loader: () => getPublishedNotes({ data: { limit: 3 } }),
	head: () => ({
		meta: [
			{ title: `${site.name} · Data engineer` },
			{ name: "description", content: `${site.name}: ${site.tagline}` },
		],
	}),
	component: Home,
});

function Home() {
	const notes = Route.useLoaderData();
	return (
		<>
			<header className="hero">
				<p className="mono kicker">{site.location}</p>
				<h1>{site.name}</h1>
				<p className="tagline">{site.tagline}</p>
				<figure className="figure">
					<Pipeline />
					<figcaption className="mono">Fig. 1: how I work</figcaption>
				</figure>
			</header>

			<section aria-labelledby="about">
				<h2 id="about">About</h2>
				{site.bio.map((paragraph) => (
					<p key={paragraph.slice(0, 32)}>{paragraph}</p>
				))}
			</section>

			<section aria-labelledby="writing">
				<h2 id="writing">Writing</h2>
				<PublishedNotes notes={notes} label="Latest writing" />
				<p>
					<Link to="/writing" className="more">
						All writing →
					</Link>
				</p>
			</section>

			<section aria-labelledby="links">
				<h2 id="links">Links</h2>
				<SiteLinks label="Elsewhere" />
			</section>
		</>
	);
}

// Each route runs from a source box, behind the transform box, into shipped systems.
const sources = [
	{ label: "ideas", y: 16, route: "M128 38 H214 V120 H560" },
	{ label: "data", y: 98, route: "M128 120 H560" },
	{ label: "problems", y: 180, route: "M128 202 H214 V120 H560" },
];

// Where the dots rest when motion is reduced: one per wire, mid-journey.
const restingDots = [
	[214, 82],
	[262, 120],
	[180, 202],
	[500, 120],
];

// Animated with SMIL <animateMotion> only, no JS. CSS swaps the moving dots for the
// resting ones under prefers-reduced-motion.
function Pipeline() {
	return (
		<svg
			className="pipeline"
			viewBox="0 0 720 240"
			role="img"
			aria-labelledby="pipeline-title"
		>
			<title id="pipeline-title">
				Ideas, data and problems flow through a transform step into shipped
				systems.
			</title>
			{sources.map((source) => (
				<path key={source.label} className="wire" d={source.route} />
			))}
			<path className="wire wire-out" d="M440 120 H560" />
			<g className="dots-moving">
				{sources.flatMap((source, i) =>
					[0, 1].map((n) => (
						<circle key={`${source.label}-${n}`} className="dot" r="5">
							<animateMotion
								path={source.route}
								dur="4.5s"
								begin={`${-(i * 0.7 + n * 2.25)}s`}
								repeatCount="indefinite"
							/>
						</circle>
					)),
				)}
			</g>
			<g className="dots-resting">
				{restingDots.map(([cx, cy]) => (
					<circle key={`${cx}-${cy}`} className="dot" cx={cx} cy={cy} r="5" />
				))}
			</g>
			{sources.map((source) => (
				<g key={source.label}>
					<rect className="box" x="8" y={source.y} width="120" height="44" />
					<text className="box-label" x="68" y={source.y + 28}>
						{source.label}
					</text>
				</g>
			))}
			<rect className="box" x="300" y="90" width="140" height="60" />
			<text className="box-label" x="370" y="126">
				transform
			</text>
			<rect className="box box-out" x="560" y="84" width="152" height="72" />
			<text className="box-label" x="636" y="116">
				<tspan x="636">shipped</tspan>
				<tspan x="636" dy="20">
					systems
				</tspan>
			</text>
		</svg>
	);
}
