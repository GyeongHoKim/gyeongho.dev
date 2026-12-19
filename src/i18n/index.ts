import { ui } from "./ui";

export const LOCALES = ["ko", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export const LANGUAGE_TAGS: Record<Locale, string> = {
	ko: "ko-KR",
	en: "en-US",
};

export type UiKey = keyof typeof ui.ko;

export function isLocale(value: string): value is Locale {
	return (LOCALES as readonly string[]).includes(value);
}

export function localePath(locale: Locale, path = ""): string {
	const [pathname, ...rest] = path.split("#");
	const hash = rest.length > 0 ? `#${rest.join("#")}` : "";
	const segments = pathname.split("/").filter(Boolean);
	return `/${[locale, ...segments].join("/")}/${hash}`;
}

export function switchLocalePath(pathname: string, to: Locale): string {
	const [first, ...rest] = pathname.split("/").filter(Boolean);
	const tail = first !== undefined && isLocale(first) ? rest : [first, ...rest];
	return localePath(to, tail.filter(Boolean).join("/"));
}

export function getLocaleStaticPaths(): { params: { lang: Locale } }[] {
	return LOCALES.map((lang) => ({ params: { lang } }));
}

export function t(
	locale: Locale,
	key: UiKey,
	values?: Record<string, string>,
): string {
	const text: string = ui[locale][key];
	return values
		? text.replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match)
		: text;
}
