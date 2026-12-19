import { defineConfig } from "@playwright/test";
import { DEFAULT_LOCALE, localePath } from "./src/i18n";
import { DESKTOP, MOBILE } from "./tests/e2e/projects";

// Its own port, so the tests never reach a dev server or a preview of the
// real posts.
const PORT = 4500;
const BASE_URL = `http://localhost:${PORT}`;

export default defineConfig({
	testDir: "tests/e2e",
	webServer: {
		command: `pnpm preview --port ${PORT} --ignore-lock`,
		env: { E2E_BUILD: "1" },
		url: new URL(localePath(DEFAULT_LOCALE), BASE_URL).href,
		reuseExistingServer: !process.env.CI,
	},
	use: { baseURL: BASE_URL, browserName: "chromium" },
	projects: [
		{ name: DESKTOP, use: { viewport: { width: 1440, height: 900 } } },
		{ name: MOBILE, use: { viewport: { width: 390, height: 844 } } },
	],
});
