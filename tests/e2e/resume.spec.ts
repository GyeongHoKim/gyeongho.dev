import { expect, test } from "@playwright/test";
import { LOCALES, t } from "../../src/i18n";
import { resumePdfPath } from "../../src/lib/resume-path";

for (const lang of LOCALES) {
	const other = LOCALES.find((locale) => locale !== lang) ?? lang;

	test(`${lang}: the viewer renders the PDF and switches language in place`, async ({
		page,
	}) => {
		const path = `/${lang}/resume/`;
		await page.goto(path);
		const viewer = page.getByRole("region", { name: t(lang, "resume.viewer") });
		const download = page.getByRole("link", {
			name: t(lang, "resume.download"),
		});
		await expect(viewer.locator("canvas").first()).toBeVisible();
		await expect(download).toHaveAttribute("href", resumePdfPath(lang));

		await page
			.getByRole("group", { name: t(lang, "resume.languages") })
			.getByRole("button", { pressed: false })
			.click();
		await expect(download).toHaveAttribute("href", resumePdfPath(other));
		await expect(viewer.locator("canvas").first()).toBeVisible();
		await expect(page).toHaveURL(path);
	});
}
