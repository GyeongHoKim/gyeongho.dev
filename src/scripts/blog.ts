import type { GhInput } from "@ghds/web-components/input";
import type { GhPagination } from "@ghds/web-components/pagination";
import type { GhToggle } from "@ghds/web-components/toggle";
import { ALL } from "./filter";

export const POSTS_PER_PAGE = 10;
const SEARCH_DELAY_MS = 150;

export interface BlogFilter {
	query: string;
	tag: string;
	series: string;
}

export interface PostEntry {
	title: string;
	tags: readonly string[];
	series?: string;
}

export function matchesFilter(post: PostEntry, filter: BlogFilter): boolean {
	const text = [post.title, ...post.tags].join(" ").toLocaleLowerCase();
	const terms = filter.query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
	return (
		terms.every((term) => text.includes(term)) &&
		(filter.tag === ALL || post.tags.includes(filter.tag)) &&
		(filter.series === ALL || post.series === filter.series)
	);
}

export function pageCount(total: number): number {
	return Math.max(1, Math.ceil(total / POSTS_PER_PAGE));
}

export function clampPage(page: number, total: number): number {
	return Number.isInteger(page)
		? Math.min(Math.max(page, 1), pageCount(total))
		: 1;
}

const PARAMS = { query: "q", tag: "tag", series: "series", page: "page" };

function readState(url: URL): BlogFilter & { page: number } {
	const params = url.searchParams;
	return {
		query: params.get(PARAMS.query) ?? "",
		tag: params.get(PARAMS.tag) ?? ALL,
		series: params.get(PARAMS.series) ?? ALL,
		page: Number(params.get(PARAMS.page) ?? 1),
	};
}

function writeState(state: BlogFilter & { page: number }): string {
	const url = new URL(location.href);
	const set = (key: string, value: string, empty: string) => {
		if (value === empty) url.searchParams.delete(key);
		else url.searchParams.set(key, value);
	};
	set(PARAMS.query, state.query.trim(), "");
	set(PARAMS.tag, state.tag, ALL);
	set(PARAMS.series, state.series, ALL);
	set(PARAMS.page, String(state.page), "1");
	return url.href;
}

export function initBlogFilter(root: HTMLElement): void {
	const search = root.querySelector<GhInput>("[data-blog-search]");
	const pager = root.querySelector<GhPagination>("[data-blog-pager]");
	const toggles = root.querySelectorAll<GhToggle>("[data-tag-filter]");
	const seriesButtons = root.querySelectorAll<HTMLButtonElement>(
		"[data-series-filter]",
	);
	const posts = [...root.querySelectorAll<HTMLElement>("[data-post]")];
	const years = root.querySelectorAll<HTMLElement>("[data-year]");
	const none = root.querySelector<HTMLElement>("[data-filter-none]");
	const entries = posts.map((post) => ({
		element: post,
		entry: {
			title: post.dataset.title ?? "",
			tags: JSON.parse(post.dataset.tags ?? "[]") as string[],
			series: post.dataset.series,
		},
	}));
	const state = readState(new URL(location.href));

	const render = () => {
		const matches = entries.filter(({ entry }) => matchesFilter(entry, state));
		state.page = clampPage(state.page, matches.length);
		const start = (state.page - 1) * POSTS_PER_PAGE;
		const shown = new Set(
			matches
				.slice(start, start + POSTS_PER_PAGE)
				.map(({ element }) => element),
		);
		for (const post of posts) post.hidden = !shown.has(post);
		for (const year of years) {
			year.hidden = year.querySelector("[data-post]:not([hidden])") === null;
		}
		if (none) none.hidden = matches.length > 0;
		if (search && search.value !== state.query) search.value = state.query;
		for (const toggle of toggles) {
			toggle.pressed = toggle.dataset.tagFilter === state.tag;
		}
		for (const button of seriesButtons) {
			button.setAttribute(
				"aria-pressed",
				String(button.dataset.seriesFilter === state.series),
			);
		}
		if (pager) {
			pager.count = pageCount(matches.length);
			pager.page = state.page;
			pager.hidden = pager.count === 1;
		}
	};

	const update = (change: Partial<BlogFilter & { page: number }>) => {
		const pageTurn = "page" in change;
		Object.assign(state, pageTurn ? change : { ...change, page: 1 });
		render();
		const href = writeState(state);
		if (pageTurn) history.pushState(null, "", href);
		else history.replaceState(null, "", href);
	};

	let searchTimer: number | undefined;
	search?.addEventListener("input", () => {
		window.clearTimeout(searchTimer);
		searchTimer = window.setTimeout(
			() => update({ query: search.value }),
			SEARCH_DELAY_MS,
		);
	});
	for (const toggle of toggles) {
		toggle.addEventListener("change", () => {
			update({ tag: toggle.dataset.tagFilter ?? ALL });
		});
	}
	for (const button of seriesButtons) {
		button.addEventListener("click", () => {
			const name = button.dataset.seriesFilter ?? ALL;
			update({ series: state.series === name ? ALL : name });
		});
	}
	pager?.addEventListener("page-change", (event) => {
		update({ page: (event as CustomEvent<number>).detail });
		root.scrollIntoView({ block: "start" });
	});
	window.addEventListener("popstate", () => {
		Object.assign(state, readState(new URL(location.href)));
		render();
	});

	render();
}
