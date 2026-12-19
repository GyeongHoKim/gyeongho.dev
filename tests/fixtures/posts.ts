import { readFileSync } from "node:fs";
import type { Locale } from "../../src/i18n";

export const OLDER = "older-post";
export const NEWER = "newer-post";
/** Dated after every published post, so a leaked draft would be listed first. */
export const DRAFT = "draft-post";

export const PUBLISHED = [NEWER, OLDER];

export function postPath(locale: Locale, slug: string): string {
	return `/${locale}/blog/${slug}/`;
}

function frontMatter(locale: Locale, slug: string, key: string): string {
	const file = new URL(`blog/${locale}/${slug}.md`, import.meta.url);
	const pattern = new RegExp(`^${key}: "(.*)"$`, "m");
	const value = pattern.exec(readFileSync(file, "utf8"))?.[1];
	if (!value) throw new Error(`${slug} has no ${key}`);
	return value;
}

export const postTitle = (locale: Locale, slug: string) =>
	frontMatter(locale, slug, "title");

export const postSeries = (locale: Locale, slug: string) =>
	frontMatter(locale, slug, "series");
