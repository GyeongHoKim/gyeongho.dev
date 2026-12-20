import { expect, it } from "vitest";
import {
	type BlogFilter,
	clampPage,
	matchesFilter,
	POSTS_PER_PAGE,
	pageCount,
} from "../../src/scripts/blog";
import { ALL } from "../../src/scripts/filter";

const post = { title: "WebGPU fisheye dewarping", tags: ["Video", "GPU"] };
const filter = (change: Partial<BlogFilter> = {}): BlogFilter => ({
	query: "",
	tag: ALL,
	series: ALL,
	...change,
});

it("matches every search word against the title and tags, ignoring case", () => {
	expect(matchesFilter(post, filter({ query: "webgpu" }))).toBe(true);
	expect(matchesFilter(post, filter({ query: "  dewarping  video " }))).toBe(
		true,
	);
	expect(matchesFilter(post, filter({ query: "dewarping react" }))).toBe(false);
});

it("combines the search with the tag and series filters", () => {
	expect(matchesFilter(post, filter({ query: "fisheye", tag: "GPU" }))).toBe(
		true,
	);
	expect(
		matchesFilter(post, filter({ query: "fisheye", tag: "Testing" })),
	).toBe(false);
	expect(matchesFilter(post, filter({ series: "FishEye" }))).toBe(false);
});

it("keeps the page inside the pages the results fill", () => {
	const total = POSTS_PER_PAGE * 2 + 1;
	expect(pageCount(0)).toBe(1);
	expect(pageCount(total)).toBe(3);
	expect(clampPage(5, total)).toBe(3);
	expect(clampPage(0, total)).toBe(1);
	expect(clampPage(Number.NaN, total)).toBe(1);
});
