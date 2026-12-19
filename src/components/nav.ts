export const SECTIONS = [
	"about",
	"portfolio",
	"talks",
	"resume",
	"blog",
] as const;

export const NAV_PAGES = [...SECTIONS, "rss"] as const;

export const SLASH_PAGES = [
	{ name: "now", path: "about#now" },
	{ name: "uses", path: "uses" },
	{ name: "colophon", path: "colophon" },
] as const;

export type SlashPage = (typeof SLASH_PAGES)[number]["name"];

export const slashLabel = (name: SlashPage) => `/${name}`;

export type NavPage = (typeof NAV_PAGES)[number];
