import { createFileRoute } from "@tanstack/react-router";
import css from "./-design/3.css?url";
import {
	bio,
	focus,
	isPending,
	links,
	location,
	name,
	projects,
	role,
	sampleNotes,
	year,
} from "./-design/content";

export const Route = createFileRoute("/design/3")({
	staticData: { bare: true },
	head: () => ({
		meta: [
			{ title: "Direction 3: Bold expressive · Niko Bussey" },
			{ name: "robots", content: "noindex" },
		],
		links: [{ rel: "stylesheet", href: css }],
	}),
	component: Expressive,
});

const words = [...focus.work, ...focus.learning, "Civic tech", "Public data"];
const tones = ["d3-lime", "d3-pink", "d3-sky", "d3-cream"];

function Expressive() {
	const [first, last] = name.split(" ");
	return (
		<div className="d3">
			<p className="d3-label">Direction 3: Bold expressive</p>

			<header className="d3-top">
				<span className="d3-mark">NB</span>
				<nav aria-label="Sections">
					<a className="d3-nav-link" href="#projects">
						Projects
					</a>
					<a className="d3-nav-link" href="#contact">
						Say hi
					</a>
				</nav>
			</header>

			<main>
				<section className="d3-hero" aria-labelledby="d3-name">
					<h1 id="d3-name">
						<span>{first}</span> <span>{last}</span>
					</h1>
					<p className="d3-sticker">
						{role}
						<br />
						<small>{location}</small>
					</p>
					<p className="d3-big">
						Data pipelines that rerun clean, models people can read, and
						failures that say where.
					</p>
				</section>

				<div className="d3-marquee" aria-hidden="true">
					<div className="d3-track">
						{[0, 1].map((copy) => (
							<span key={copy}>
								{words.map((w) => (
									<span key={w} className="d3-word">
										{w} <span className="d3-star">✦</span>
									</span>
								))}
							</span>
						))}
					</div>
				</div>

				<section className="d3-about" aria-labelledby="d3-about">
					<h2 id="d3-about">About</h2>
					<div>
						{bio.map((p) => (
							<p key={p.slice(0, 24)}>{p}</p>
						))}
					</div>
				</section>

				<section
					id="projects"
					className="d3-projects"
					aria-labelledby="d3-projects"
				>
					<h2 id="d3-projects">Projects</h2>
					<ul>
						{projects.map((project, i) => (
							<li key={project.name} className={`d3-tile ${tones[i]}`}>
								{project.status === "In progress" && (
									<span className="d3-badge">In progress</span>
								)}
								<h3>
									<a className="d3-title-link" href={project.repo}>
										{project.name}
									</a>
								</h3>
								<p>{project.line}</p>
								<p className="d3-stack">{project.stack.join(" + ")}</p>
								{project.live && (
									<a className="d3-pill" href={project.live}>
										Play it live →
									</a>
								)}
							</li>
						))}
					</ul>
				</section>

				<section
					id="contact"
					className="d3-contact"
					aria-labelledby="d3-contact"
				>
					<h2 id="d3-contact">Find me</h2>
					<ul>
						{links.map((link) => (
							<li key={link.label}>
								{isPending(link) ? (
									<span className="d3-pending">
										{link.label} <small>(coming soon)</small>
									</span>
								) : (
									<a href={link.href}>{link.label} ↗</a>
								)}
							</li>
						))}
					</ul>
				</section>
			</main>

			<footer className="d3-footer">
				<span>
					© {year} {name}
				</span>
				<a href="#sign-in-preview">Sign in</a>
			</footer>

			<OtherPages />
		</div>
	);
}

function OtherPages() {
	return (
		<aside className="d3-other" aria-labelledby="d3-other">
			<h2 id="d3-other">Other pages</h2>
			<div className="d3-other-grid">
				<figure id="sign-in-preview" className="d3-card">
					<figcaption>Sign in</figcaption>
					<form className="d3-form" onSubmit={(e) => e.preventDefault()}>
						<label>
							Email
							<input type="email" name="email" autoComplete="off" />
						</label>
						<label>
							Password
							<input type="password" name="password" autoComplete="off" />
						</label>
						<button type="submit">Let me in</button>
						<p>
							New here? <a href="#sign-in-preview">Make an account</a>
						</p>
					</form>
				</figure>
				<figure className="d3-card">
					<figcaption>Notes</figcaption>
					<div className="d3-form">
						<label>
							New note
							<textarea rows={3} />
						</label>
						<button type="button">Add note</button>
					</div>
					<ul className="d3-notes" aria-label="Sample notes">
						{sampleNotes.map((note, i) => (
							<li key={note.id} className={tones[i]}>
								<p className="d3-note-date">
									{note.date}
									{note.published && (
										<span className="d3-badge">Published</span>
									)}
								</p>
								<p>{note.body}</p>
								<p className="d3-note-actions">
									<button type="button" className="d3-small">
										{note.published ? "Unpublish" : "Publish"}
									</button>
									<button type="button" className="d3-small">
										Delete
									</button>
								</p>
							</li>
						))}
					</ul>
				</figure>
			</div>
		</aside>
	);
}
