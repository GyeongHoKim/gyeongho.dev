import { type APIRequestContext, expect, test } from "@playwright/test";
import { DESKTOP } from "./projects";

const locs = (xml: string) =>
	[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, loc]) => new URL(loc));

async function builtPages(request: APIRequestContext): Promise<string[]> {
	const index = await (await request.get("/sitemap-index.xml")).text();
	const sitemaps = await Promise.all(
		locs(index).map(async (url) => (await request.get(url.pathname)).text()),
	);
	return sitemaps.flatMap(locs).map((url) => url.pathname);
}

test("every page renders cleanly and links only to pages that exist", async ({
	page,
	request,
}) => {
	test.slow();
	const checkLinks = test.info().project.name === DESKTOP;
	const paths = await builtPages(request);
	expect(paths.length).toBeGreaterThan(0);
	const checked = new Set<string>();

	for (const path of paths) {
		await test.step(path, async () => {
			const errors: string[] = [];
			const onError = (error: Error) => errors.push(error.message);
			page.on("pageerror", onError);
			const response = await page.goto(path);
			expect(response?.status()).toBe(200);

			await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
			const overflow = await page.evaluate(
				() =>
					document.documentElement.scrollWidth -
					document.documentElement.clientWidth,
			);
			expect(overflow).toBeLessThanOrEqual(0);

			if (checkLinks) {
				const targets = await page.evaluate(() => {
					const found = new Set<string>();
					for (const element of document.querySelectorAll("*"))
						for (const { name, value } of element.attributes)
							if (name !== "srcset" && /^\/(?!\/)\S*$/.test(value))
								found.add(value.split("#")[0]);
					return [...found];
				});
				for (const target of targets) {
					if (checked.has(target)) continue;
					checked.add(target);
					const linked = await request.get(target);
					expect(linked.status(), target).toBeLessThan(400);
				}
			}
			page.off("pageerror", onError);
			expect(errors).toEqual([]);
		});
	}
});
