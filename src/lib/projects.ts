import { z } from "astro/zod";
import data from "../data/projects.json";
import { LOCALES, type Locale, localePath } from "../i18n";

const localized = <T extends z.ZodType>(value: T) =>
	z.record(z.enum(LOCALES), value);

const text = z.string().min(1);
const localizedText = localized(text);
const localizedList = localized(z.array(text).min(1));

/** An absolute URL, or a site path such as "/portfolio/" that has no locale prefix yet. */
const href = z.union(
	[
		z.url({ protocol: /^https?$/ }),
		z.string().regex(new RegExp(`^/(?!/|(?:${LOCALES.join("|")})(?:/|$))`)),
	],
	{
		error: "href must be an absolute URL or a site path starting with /",
	},
);

/** Hand-built panels, each a component in src/components/portfolio/. */
const CUSTOM_PANELS = ["wipe", "ghds"] as const;
export type CustomPanel = (typeof CUSTOM_PANELS)[number];

/** Portfolio headings, in the order they appear. */
const CHAPTERS = ["company", "oss"] as const;
export type Chapter = (typeof CHAPTERS)[number];

const PORTFOLIO_ASSETS_DIR = "src/assets/portfolio/";

const fileName = (extensions: string, example: string) =>
	z.string().regex(new RegExp(`^[\\w.-]+\\.(?:${extensions})$`, "i"), {
		error: `must be a file name in ${PORTFOLIO_ASSETS_DIR} such as "${example}"`,
	});
const imageFile = fileName("jpe?g|png|webp|avif", "screen.png");
const videoFile = fileName("mp4|webm", "screen.mp4");

const mediaSchema = z.discriminatedUnion("kind", [
	z.object({ kind: z.literal("image"), src: imageFile, alt: localizedText }),
	z.object({
		kind: z.literal("video"),
		src: videoFile,
		poster: imageFile.optional(),
		label: localizedText,
	}),
	z.object({
		kind: z.literal("flow"),
		flow: localizedList,
		highlight: z.number().int().nonnegative(),
	}),
	z.object({ kind: z.literal("custom"), component: z.enum(CUSTOM_PANELS) }),
]);

const projectSchema = z
	.object({
		name: localizedText,
		description: localizedText,
		tags: localized(z.array(text)),
		links: z.array(z.object({ label: localizedText, href })),
		/** Listed in Portfolio only, not among the Home cards, and may have no links. */
		portfolioOnly: z.boolean().optional(),
		chapter: z.enum(CHAPTERS).optional(),
		/** Longer Portfolio text. Falls back to `description`. */
		detail: localizedText.optional(),
		did: localizedList.optional(),
		/** Address bar text of the Portfolio screen. Falls back to `name`. */
		address: text.optional(),
		/** Without it, Portfolio shows the "on its way" panel. */
		media: mediaSchema.optional(),
	})
	.refine((project) => project.portfolioOnly || project.links.length > 0, {
		path: ["links"],
		error: "links needs at least one item",
	});

export type Project = z.infer<typeof projectSchema>;

function parseProjects(input: unknown): Project[] {
	const result = z.array(projectSchema).safeParse(input);
	if (result.success) return result.data;
	const lines = result.error.issues.map((issue) => {
		const [index, ...field] = issue.path;
		return `projects[${String(index)}].${field.join(".")}: ${issue.message}`;
	});
	throw new Error(`Invalid projects data\n${lines.join("\n")}`);
}

export const projects: Project[] = parseProjects(data);

export const homeProjects: Project[] = projects.filter(
	(project) => !project.portfolioOnly,
);

/** Grouped by chapter in CHAPTERS order, projects without one last; JSON order holds within a group. */
export const portfolioProjects: Project[] = projects.toSorted(
	(a, b) => chapterRank(a.chapter) - chapterRank(b.chapter),
);

function chapterRank(chapter: Chapter | undefined): number {
	return chapter === undefined ? CHAPTERS.length : CHAPTERS.indexOf(chapter);
}

export function isExternalHref(href: string): boolean {
	return /^https?:/.test(href);
}

export function projectLinkHref(locale: Locale, href: string): string {
	return isExternalHref(href) ? href : localePath(locale, href);
}
