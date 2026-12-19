import { expect, test } from "@playwright/test";
import { t } from "../../src/i18n";
import { MOBILE } from "./projects";

test("the mobile menu opens from anywhere on the page and closes", async ({
	page,
}, testInfo) => {
	test.skip(
		testInfo.project.name !== MOBILE,
		"wide screens show the header nav",
	);
	await page.goto("/en/about/");
	const menu = page.getByRole("button", { name: t("en", "nav.menu") });
	await expect(menu).toBeVisible();

	await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
	await expect(menu).toBeInViewport();
	await menu.click();
	const sheet = page.getByRole("dialog", { name: t("en", "nav.menu") });
	await expect(
		sheet.getByRole("link", { name: t("en", "nav.blog") }),
	).toBeInViewport();
	await sheet.getByRole("button", { name: t("en", "nav.close") }).click();
	await expect(sheet).toBeHidden();
});
