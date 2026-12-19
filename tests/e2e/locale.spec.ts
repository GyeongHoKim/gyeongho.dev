import { test } from "@playwright/test";
import { DEFAULT_LOCALE, type Locale, localePath } from "../../src/i18n";

const cases: [browserLocale: string, expected: Locale][] = [
	["ko-KR", "ko"],
	["en-US", "en"],
	["ja-JP", DEFAULT_LOCALE],
];

for (const [browserLocale, expected] of cases) {
	test(`/ sends a ${browserLocale} browser to ${localePath(expected)}`, async ({
		browser,
	}) => {
		const context = await browser.newContext({ locale: browserLocale });
		const page = await context.newPage();
		await page.goto("/");
		await page.waitForURL(`**${localePath(expected)}`);
		await context.close();
	});
}
