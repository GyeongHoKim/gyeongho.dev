import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { getLocaleStaticPaths, type Locale, localePath, t } from "../../i18n";
import { getPosts, postPath } from "../../lib/posts";
import { SITE_NAME } from "../../lib/site";

export const getStaticPaths = getLocaleStaticPaths;

export async function GET(context: APIContext) {
	const locale = context.params.lang as Locale;
	const posts = await getPosts(locale);
	return rss({
		title: `${SITE_NAME} — ${t(locale, "feed.author")}`,
		description: t(locale, "feed.description"),
		site: new URL(localePath(locale), context.site),
		customData: `<language>${locale}</language>`,
		items: posts.map((post) => ({
			title: post.data.title,
			description: post.data.description,
			pubDate: post.data.pubDate,
			link: postPath(locale, post),
			categories: post.data.tags,
		})),
	});
}
