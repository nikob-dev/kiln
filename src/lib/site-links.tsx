import { isPendingLink, site } from "./site";

// A link without a real href yet renders as plain text, never as a broken link.
export function SiteLinks({ label }: { label: string }) {
	return (
		<ul className="site-links" aria-label={label}>
			{site.links.map((link) => (
				<li key={link.label}>
					{isPendingLink(link) ? (
						<span className="pending">
							{link.label} <span className="mono">(coming soon)</span>
						</span>
					) : (
						<a href={link.href} rel="me">
							{link.label}
						</a>
					)}
				</li>
			))}
		</ul>
	);
}
