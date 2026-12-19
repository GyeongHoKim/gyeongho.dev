import { expect, test } from "@playwright/test";
import { talks } from "../../src/data/talks";
import { t } from "../../src/i18n";
import { EMAIL } from "../../src/lib/site";

const titleOf = (type: string) => {
	const talk = talks.find((item) => item.type === type);
	if (!talk) throw new Error(`no ${type} talk`);
	return talk.title.en;
};

test("a type filter hides the talks of other types", async ({ page }) => {
	await page.goto("/en/talks/");
	await page
		.getByRole("button", { name: t("en", "talks.filter.award") })
		.click();
	await expect(
		page.getByRole("heading", { level: 3, name: titleOf("award") }),
	).toBeVisible();
	await expect(
		page.getByRole("heading", { level: 3, name: titleOf("seminar") }),
	).toBeHidden();
});

test("slides under review show a message instead of leaving the page", async ({
	page,
}) => {
	await page.goto("/en/talks/");
	await page
		.getByRole("link", { name: t("en", "talks.slidesLink") })
		.first()
		.click();
	await expect(
		page.getByText(t("en", "talks.review", { email: EMAIL })),
	).toBeVisible();
	await expect(page).toHaveURL("/en/talks/");
});
