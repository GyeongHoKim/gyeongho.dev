import { expect, test } from "@playwright/test";
import { t } from "../../src/i18n";
import { WEBMENTION_ENDPOINT } from "../../src/lib/webmentions";
import { DESKTOP } from "./projects";

const SOURCE = "https://example.com/my-note/";

test("the form sends a webmention for the page it is on", async ({
	page,
}, testInfo) => {
	test.skip(testInfo.project.name !== DESKTOP);
	const sent = Promise.withResolvers<URLSearchParams>();
	await page.route(WEBMENTION_ENDPOINT, async (route) => {
		sent.resolve(new URLSearchParams(route.request().postData() ?? ""));
		await route.fulfill({ status: 201, body: "" });
	});
	const path = "/en/guestbook/";
	await page.goto(path);
	await page
		.getByRole("textbox", { name: t("en", "guestbook.formLabel") })
		.fill(SOURCE);
	await page.getByRole("button", { name: t("en", "guestbook.send") }).click();

	const body = await sent.promise;
	expect(body.get("source")).toBe(SOURCE);
	expect(new URL(body.get("target") ?? "").pathname).toBe(path);
});
