import { type Locale, localePath } from "../i18n";

export const SITE_URL = "https://gyeongho.dev";
export const SITE_NAME = new URL(SITE_URL).hostname;
export const AUTHOR_NAME = "GyeongHo Kim";
export const EMAIL = `me@${SITE_NAME}`;
export const GITHUB_USERNAME = "GyeongHoKim";
export const GITHUB_URL = `https://github.com/${GITHUB_USERNAME}`;
export const GHDS_URL = "https://gyeonghokim.github.io/gyeongho-design-system";
export const WEBRING = {
	url: "https://xn--sr8hvo.ws",
	name: "An IndieWeb Webring",
} as const;
export const BUTTON88 = {
	src: "/buttons/gyeongho-dev.svg",
	width: 88,
	height: 31,
} as const;

export function githubRepo(name: string): { slug: string; url: string } {
	return {
		slug: `${GITHUB_USERNAME}/${name}`,
		url: `${GITHUB_URL}/${name}`,
	};
}

export function feedPath(locale: Locale): string {
	return `${localePath(locale)}feed.xml`;
}

export function pageTitle(name: string): string {
	return `${name} — ${AUTHOR_NAME}`;
}

export function siteTitle(name: string): string {
	return `${name} · ${SITE_NAME}`;
}
