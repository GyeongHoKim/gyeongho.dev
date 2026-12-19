import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { Locale } from "../i18n";
// scripts/new-post.mjs runs this file in Node, which needs the .ts extension on relative imports.
import { BLOG_DIR } from "./blog-source.ts";
import { SERIES } from "./series.ts";

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const PLACEHOLDERS: Record<
	Locale,
	{ title: string; description: string; body: string }
> = {
	ko: { title: "[제목]", description: "[한 문장 요약]", body: "[본문]" },
	en: {
		title: "[Title]",
		description: "[One-sentence summary]",
		body: "[Body]",
	},
};

export const POST_LOCALES = Object.keys(PLACEHOLDERS) as Locale[];
export const DEFAULT_POST_LOCALE: Locale = "ko";

function isValidSlug(slug: string): boolean {
	return SLUG.test(slug);
}

export function postFilePath(slug: string, locale: Locale): string {
	return `${BLOG_DIR}/${locale}/${slug}.md`;
}

function localDate(date: Date): string {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
}

export function postTemplate(locale: Locale, date: Date): string {
	const { title, description, body } = PLACEHOLDERS[locale];
	return `---
title: "${title}"
description: "${description}"
pubDate: ${localDate(date)}
tags: []
# series: "${SERIES[0]}"
draft: true
---

${body}
`;
}

export class NewPostError extends Error {}

function isPostLocale(locale: string): locale is Locale {
	return Object.hasOwn(PLACEHOLDERS, locale);
}

/**
 * Writes a new post under the repository `root` and returns its path relative
 * to `root`. Never overwrites an existing file.
 */
export async function createPost(
	root: string,
	slug: string,
	locale: string,
	date: Date,
): Promise<string> {
	if (!isValidSlug(slug))
		throw new NewPostError(
			`"${slug}" is not a slug (lowercase words joined by hyphens)`,
		);
	if (!isPostLocale(locale))
		throw new NewPostError(
			`"${locale}" is not a language (${POST_LOCALES.join(" or ")})`,
		);
	const file = postFilePath(slug, locale);
	const target = join(root, file);
	await mkdir(dirname(target), { recursive: true });
	try {
		await writeFile(target, postTemplate(locale, date), { flag: "wx" });
	} catch (error) {
		if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
		throw new NewPostError(`${file} already exists`);
	}
	return file;
}
