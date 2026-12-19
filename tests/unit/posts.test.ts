import { expect, it } from "vitest";
import {
	assertLocaleTags,
	groupBySeries,
	type Post,
	selectPosts,
} from "../../src/lib/posts";
import { SERIES } from "../../src/lib/series";
import { TAGS } from "../../src/lib/tags";

const post = (id: string, pubDate: string, data = {}) =>
	({
		id,
		data: { pubDate: new Date(pubDate), tags: [], draft: false, ...data },
	}) as unknown as Post;

const onlyIn = (locale: keyof typeof TAGS, other: keyof typeof TAGS) =>
	TAGS[locale].find((tag) => !(TAGS[other] as readonly string[]).includes(tag));
const koTag = onlyIn("ko", "en");
const enTag = onlyIn("en", "ko");

it("selects one locale, newest first, with drafts only when asked", () => {
	const all = [
		post("ko/a", "2026-01-01"),
		post("ko/b", "2026-03-01"),
		post("en/a", "2026-04-01"),
		post("ko/c", "2026-02-01", { draft: true }),
	];
	const ids = (includeDrafts: boolean) =>
		selectPosts(all, "ko", includeDrafts).map((p) => p.id);
	expect(ids(false)).toEqual(["ko/b", "ko/a"]);
	expect(ids(true)).toEqual(["ko/b", "ko/c", "ko/a"]);
});

it("rejects a tag of the other locale and names the post and the tag", () => {
	expect(() =>
		assertLocaleTags([
			post("ko/a", "2026-01-01", { tags: [koTag] }),
			post("en/a", "2026-01-01", { tags: [enTag] }),
		]),
	).not.toThrow();
	expect(() =>
		assertLocaleTags([post("en/b", "2026-01-01", { tags: [enTag, koTag] })]),
	).toThrow(/en\/b/);
	expect(() =>
		assertLocaleTags([post("en/b", "2026-01-01", { tags: [enTag, koTag] })]),
	).toThrow(koTag);
});

it("groups posts in series order and skips empty series", () => {
	const [first, second] = SERIES;
	const groups = groupBySeries([
		post("ko/a", "2026-01-01", { series: second }),
		post("ko/b", "2026-01-02", { series: first }),
		post("ko/c", "2026-01-03"),
	]);
	expect(groups.map((group) => group.series)).toEqual([first, second]);
});
