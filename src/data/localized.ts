import { LOCALES, type Locale } from "../i18n";

export type Localized = Record<Locale, string>;

export const untranslated = (text: string): Localized =>
	Object.fromEntries(LOCALES.map((locale) => [locale, text])) as Localized;
