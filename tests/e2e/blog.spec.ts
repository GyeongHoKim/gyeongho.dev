import { expect, test } from "@playwright/test";
import { t } from "../../src/i18n";
import { type Series, seriesLabel } from "../../src/lib/series";
import { feedPath } from "../../src/lib/site";
import {
	DRAFT,
	NEWER,
	OLDER,
	PUBLISHED,
	postPath,
	postSeries,
	postTitle,
} from "../fixtures/posts";
import { DESKTOP } from "./projects";

test.describe("drafts", () => {
	test.beforeEach(() => {
		test.skip(test.info().project.name !== DESKTOP);
	});

	test("a draft post is not built", async ({ page }) => {
		const response = await page.goto(postPath("en", DRAFT));
		expect(response?.status()).toBe(404);
	});

	test("the feed carries the published posts only", async ({ request }) => {
		const feed = await (await request.get(feedPath("en"))).text();
		for (const slug of PUBLISHED) expect(feed).toContain(postPath("en", slug));
		expect(feed).not.toContain(postPath("en", DRAFT));
	});
});

test("a series filter keeps only the posts of that series", async ({
	page,
}) => {
	await page.goto("/en/blog/");
	const label = seriesLabel(postSeries("en", NEWER) as Series, "en");
	await page.getByRole("button", { name: label }).click();
	await expect(
		page.getByRole("link", { name: postTitle("en", NEWER) }),
	).toBeVisible();
	await expect(
		page.getByRole("link", { name: postTitle("en", OLDER) }),
	).toBeHidden();
});

test("search keeps the posts whose title or tag matches", async ({ page }) => {
	await page.goto("/en/blog/");
	await page
		.getByRole("searchbox", { name: t("en", "blog.search.label") })
		.fill(postTitle("en", OLDER));
	await expect(
		page.getByRole("link", { name: postTitle("en", OLDER) }),
	).toBeVisible();
	await expect(
		page.getByRole("link", { name: postTitle("en", NEWER) }),
	).toBeHidden();
	await expect(page).toHaveURL(/[?&]q=/);
});
