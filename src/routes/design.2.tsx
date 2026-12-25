import { createFileRoute } from "@tanstack/react-router";
import css from "./-design/2.css?url";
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

export const Route = createFileRoute("/design/2")({
	staticData: { bare: true },
	head: () => ({
		meta: [
			{ title: "Direction 2: Dark technical · Niko Bussey" },
			{ name: "robots", content: "noindex" },
		],
		links: [{ rel: "stylesheet", href: css }],
	}),
	component: Technical,
});

const statusClass = {
	Live: "d2-ok",
	Shipped: "d2-ok",
	"In progress": "d2-wip",
} as const;

function Technical() {
	return (
		<div className="d2">
			<p className="d2-label">
				<span>Direction 2: Dark technical</span>
			</p>

			<header className="d2-bar">
				<span className="d2-host">
					<span className="d2-dot d2-ok" aria-hidden="true" />
					nikobussey
				</span>
				<nav aria-label="Sections">
					<a className="d2-nav-link" href="#projects">
						projects
					</a>
					<a className="d2-nav-link" href="#contact">
						contact
					</a>
				</nav>
			</header>

			<main>
				<section className="d2-hero" aria-labelledby="d2-name">
					<p className="d2-mono d2-path">~/ {location.toLowerCase()}</p>
					<h1 id="d2-name">{name}</h1>
					<p className="d2-lede">
						{role}. I build pipelines and data models that are{" "}
						<span className="d2-hl">reliable</span>,{" "}
						<span className="d2-hl">idempotent</span> and{" "}
						<span className="d2-hl">observable</span>.
					</p>
					<dl className="d2-spec">
						<div>
							<dt>role</dt>
							<dd>{role.toLowerCase()}</dd>
						</div>
						<div>
							<dt>uptime</dt>
							<dd>~4 yrs</dd>
						</div>
						<div>
							<dt>stack</dt>
							<dd>{focus.work.join(" / ")}</dd>
						</div>
						<div>
							<dt>learning</dt>
							<dd>{focus.learning.join(" / ")}</dd>
						</div>
					</dl>
				</section>

				<section className="d2-section" aria-labelledby="d2-about">
					<h2 id="d2-about">
						<span className="d2-idx">01</span> About
					</h2>
					<div className="d2-prose">
						{bio.map((p) => (
							<p key={p.slice(0, 24)}>{p}</p>
						))}
					</div>
				</section>

				<section
					id="projects"
					className="d2-section"
					aria-labelledby="d2-projects"
				>
					<h2 id="d2-projects">
						<span className="d2-idx">02</span> Projects
					</h2>
					<ul className="d2-grid">
						{projects.map((project) => (
							<li key={project.name} className="d2-card">
								<p className="d2-mono d2-status">
									<span
										className={`d2-dot ${statusClass[project.status]}`}
										aria-hidden="true"
									/>
									{project.status.toLowerCase()}
								</p>
								<h3>
									<a className="d2-title-link" href={project.repo}>
										{project.name}
									</a>
								</h3>
								<p>{project.line}</p>
								<ul className="d2-tags" aria-label={`${project.name} stack`}>
									{project.stack.map((s) => (
										<li key={s}>{s}</li>
									))}
								</ul>
								<p className="d2-mono d2-card-links">
									<a href={project.repo}>repo ↗</a>
									{project.live && <a href={project.live}>live ↗</a>}
								</p>
							</li>
						))}
					</ul>
				</section>

				<section
					id="contact"
					className="d2-section"
					aria-labelledby="d2-contact"
				>
					<h2 id="d2-contact">
						<span className="d2-idx">03</span> Links
					</h2>
					<ul className="d2-links d2-mono">
						{links.map((link) => (
							<li key={link.label}>
								<span className="d2-key">{link.label.toLowerCase()}</span>
								{isPending(link) ? (
									<span className="d2-pending">(coming soon)</span>
								) : (
									<a href={link.href}>{link.href.replace("https://", "")}</a>
								)}
							</li>
						))}
					</ul>
				</section>
			</main>

			<footer className="d2-footer d2-mono">
				<span>
					© {year} {name}
				</span>
				<span className="d2-footer-right">
					<span>
						<span className="d2-dot d2-ok d2-pulse" aria-hidden="true" /> all
						systems normal
					</span>
					<a href="#sign-in-preview">sign in</a>
				</span>
			</footer>

			<OtherPages />
		</div>
	);
}

function OtherPages() {
	return (
		<aside className="d2-section d2-other" aria-labelledby="d2-other">
			<h2 id="d2-other">
				<span className="d2-idx">--</span> Other pages
			</h2>
			<div className="d2-other-grid">
				<figure id="sign-in-preview" className="d2-panel">
					<figcaption className="d2-mono">/sign-in</figcaption>
					<form className="d2-form" onSubmit={(e) => e.preventDefault()}>
						<label>
							<span className="d2-mono">email</span>
							<input type="email" name="email" autoComplete="off" />
						</label>
						<label>
							<span className="d2-mono">password</span>
							<input type="password" name="password" autoComplete="off" />
						</label>
						<button type="submit">Sign in</button>
						<p className="d2-mono d2-muted">
							no account? <a href="#sign-in-preview">create one</a>
						</p>
					</form>
				</figure>
				<figure className="d2-panel">
					<figcaption className="d2-mono">/notes</figcaption>
					<div className="d2-form">
						<label>
							<span className="d2-mono">new note</span>
							<textarea rows={3} />
						</label>
						<button type="button">Add note</button>
					</div>
					<ul className="d2-notes" aria-label="Sample notes">
						{sampleNotes.map((note) => (
							<li key={note.id}>
								<p className="d2-mono d2-muted">
									{note.date.toLowerCase()}
									{note.published && (
										<span className="d2-badge">published</span>
									)}
								</p>
								<p>{note.body}</p>
								<p className="d2-note-actions">
									<button type="button" className="d2-ghost">
										{note.published ? "Unpublish" : "Publish"}
									</button>
									<button type="button" className="d2-ghost">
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
