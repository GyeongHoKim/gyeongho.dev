import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";
import { DEFAULT_LOCALE, LANGUAGE_TAGS, LOCALES } from "./src/i18n";
import { isE2EBuild } from "./src/lib/blog-source";
import { SITE_URL } from "./src/lib/site";

export default defineConfig({
	site: SITE_URL,
	output: "static",
	// `astro preview` has no --outDir flag, so the e2e build gets its own folder.
	outDir: isE2EBuild ? "./dist-e2e" : "./dist",
	trailingSlash: "always",
	i18n: {
		locales: [...LOCALES],
		defaultLocale: DEFAULT_LOCALE,
		routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
	},
	integrations: [
		mdx(),
		sitemap({
			// The root page only redirects to a locale and is noindex.
			filter: (page) => new URL(page).pathname !== "/",
			i18n: { defaultLocale: DEFAULT_LOCALE, locales: LANGUAGE_TAGS },
		}),
	],
	markdown: { shikiConfig: { theme: "vitesse-light", wrap: true } },
});
