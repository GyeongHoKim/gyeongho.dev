import { readdir, readFile } from "node:fs/promises";
import { basename, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { dev } from "astro";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import {
	RESUME_DIR,
	resumePdfPath,
	resumePrintPath,
} from "../src/lib/resume-path.ts";

const root = fileURLToPath(new URL("..", import.meta.url));

async function pageCount(file) {
	const task = getDocument({ data: new Uint8Array(await readFile(file)) });
	try {
		return (await task.promise).numPages;
	} finally {
		await task.destroy();
	}
}

const locales = (await readdir(join(root, RESUME_DIR)))
	.filter((name) => extname(name) === ".md")
	.map((name) => basename(name, ".md"));

// The dev toolbar would be printed along with the page.
const server = await dev({
	root,
	logLevel: "error",
	devToolbar: { enabled: false },
});
const browser = await chromium.launch();
try {
	const page = await browser.newPage();
	for (const locale of locales) {
		const url = new URL(
			resumePrintPath(locale),
			`http://localhost:${server.address.port}`,
		);
		const response = await page.goto(url.href, { waitUntil: "networkidle" });
		if (!response?.ok())
			throw new Error(`${url.pathname} answered ${response?.status()}`);
		await page.evaluate(() => document.fonts.ready);

		const path = join("public", resumePdfPath(locale));
		await page.pdf({
			path: join(root, path),
			preferCSSPageSize: true,
			printBackground: true,
		});
		const pages = await pageCount(join(root, path));
		console.log(`${path}: ${pages} ${pages === 1 ? "page" : "pages"}`);
	}
} finally {
	await browser.close();
	await server.stop();
}
