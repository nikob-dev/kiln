import { createFileRoute } from "@tanstack/react-router";
import css from "./-design/1.css?url";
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

export const Route = createFileRoute("/design/1")({
	staticData: { bare: true },
	head: () => ({
		meta: [
			{ title: "Direction 1: Editorial · Niko Bussey" },
			{ name: "robots", content: "noindex" },
		],
		links: [{ rel: "stylesheet", href: css }],
	}),
	component: Editorial,
});

function Editorial() {
	return (
		<div className="d1">
			<p className="d1-label">Direction 1: Editorial</p>

			<header className="d1-masthead">
				<span className="d1-mark">{name}</span>
				<nav aria-label="Sections">
					<a className="d1-nav-link" href="#projects">
						Projects
					</a>
					<a className="d1-nav-link" href="#contact">
						Contact
					</a>
				</nav>
			</header>

			<main>
				<article className="d1-hero">
					<p className="d1-kicker">
						{role} · {location}
					</p>
					<h1>{name}</h1>
					<p className="d1-dek">
						Pipelines and data models that you can rerun, read and trust.
					</p>
					<section aria-labelledby="d1-about" className="d1-about">
						<h2 id="d1-about" className="d1-visually-hidden">
							About
						</h2>
						{bio.map((p) => (
							<p key={p.slice(0, 24)}>{p}</p>
						))}
						<dl className="d1-focus">
							<div>
								<dt>Works in</dt>
								<dd>{focus.work.join(", ")}</dd>
							</div>
							<div>
								<dt>Learning</dt>
								<dd>{focus.learning.join(", ")}</dd>
							</div>
						</dl>
					</section>
				</article>

				<section id="projects" aria-labelledby="d1-projects">
					<h2 id="d1-projects">Projects</h2>
					<ol className="d1-projects">
						{projects.map((project, i) => (
							<li key={project.name}>
								<span className="d1-num" aria-hidden="true">
									{String(i + 1).padStart(2, "0")}
								</span>
								<div>
									<h3>
										<a className="d1-title-link" href={project.repo}>
											{project.name}
										</a>
									</h3>
									<p>{project.line}</p>
									<p className="d1-meta">
										{project.stack.join(" · ")}
										{project.live && (
											<>
												{" · "}
												<a href={project.live}>Visit the live site</a>
											</>
										)}
										{project.status === "In progress" && " · In progress"}
									</p>
								</div>
							</li>
						))}
					</ol>
				</section>

				<section id="contact" aria-labelledby="d1-contact">
					<h2 id="d1-contact">Elsewhere</h2>
					<ul className="d1-links">
						{links.map((link) => (
							<li key={link.label}>
								{isPending(link) ? (
									<span className="d1-pending">
										{link.label} <em>(coming soon)</em>
									</span>
								) : (
									<a href={link.href}>{link.label}</a>
								)}
							</li>
						))}
					</ul>
				</section>
			</main>

			<footer className="d1-footer">
				<p>
					© {year} {name}. Set in Newsreader.
				</p>
				<a href="#sign-in-preview" className="d1-small">
					Sign in
				</a>
			</footer>

			<OtherPages />
		</div>
	);
}

function OtherPages() {
	return (
		<aside className="d1-other" aria-labelledby="d1-other">
			<h2 id="d1-other">Other pages</h2>
			<div className="d1-other-grid">
				<figure id="sign-in-preview">
					<figcaption>Sign in</figcaption>
					<form className="d1-form" onSubmit={(e) => e.preventDefault()}>
						<label>
							Email
							<input type="email" name="email" autoComplete="off" />
						</label>
						<label>
							Password
							<input type="password" name="password" autoComplete="off" />
						</label>
						<button type="submit">Sign in</button>
						<p className="d1-small">
							No account? <a href="#sign-in-preview">Create one</a>
						</p>
					</form>
				</figure>
				<figure>
					<figcaption>Notes</figcaption>
					<div className="d1-notes">
						<label>
							New note
							<textarea rows={3} />
						</label>
						<button type="button">Add note</button>
						<ul aria-label="Sample notes">
							{sampleNotes.map((note) => (
								<li key={note.id}>
									<p>{note.body}</p>
									<p className="d1-meta">
										{note.date}
										{note.published && " · Published"}
										<button type="button" className="d1-text-button">
											{note.published ? "Unpublish" : "Publish"}
										</button>
										<button type="button" className="d1-text-button">
											Delete
										</button>
									</p>
								</li>
							))}
						</ul>
					</div>
				</figure>
			</div>
		</aside>
	);
}
