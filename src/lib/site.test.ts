import { describe, expect, test } from "bun:test";
import { isPendingLink, site } from "./site";

describe("site", () => {
	test("site_links_marks_todo_hrefs_as_pending", () => {
		const pending = site.links.filter(isPendingLink).map((l) => l.label);
		expect(pending).toEqual(["LinkedIn", "Bluesky", "Email"]);
	});

	test("site_links_github_is_a_real_url", () => {
		const github = site.links.find((l) => l.label === "GitHub");
		expect(github && isPendingLink(github)).toBe(false);
		expect(github?.href).toBe("https://github.com/nikob-dev");
	});
});
