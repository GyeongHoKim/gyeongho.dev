import { LOCALES, type Locale, localePath } from "../i18n";
import { truncate } from "./format";
import { fetchMentions, type Mention } from "./webmentions";

const MAX_TEXT_LENGTH = 280;

export type GuestbookEntry = {
	author: string;
	authorUrl?: string;
	text: string;
	source: string;
	date?: Date;
};

export function guestbookTarget(site: URL, locale: Locale): string {
	return new URL(localePath(locale, "guestbook"), site).href;
}

/** Every locale's guestbook URL, so mentions of any of them show up together. */
export function guestbookTargets(site: URL): string[] {
	return LOCALES.map((locale) => guestbookTarget(site, locale));
}

export function toGuestbookEntries(mentions: Mention[]): GuestbookEntry[] {
	const bySource = new Map<string, GuestbookEntry>();
	for (const mention of mentions) {
		if (mention.type !== "reply" && mention.type !== "mention") continue;
		if (bySource.has(mention.url)) continue;
		const entry: GuestbookEntry = {
			author: mention.author.name,
			text: truncate(mention.text ?? mention.url, MAX_TEXT_LENGTH),
			source: mention.url,
		};
		if (mention.author.url) entry.authorUrl = mention.author.url;
		if (mention.published) entry.date = mention.published;
		bySource.set(mention.url, entry);
	}
	const time = (entry: GuestbookEntry) => entry.date?.getTime();
	return [...bySource.values()].sort((a, b) => {
		const ta = time(a);
		const tb = time(b);
		if (ta === tb) return 0;
		if (ta === undefined) return 1;
		if (tb === undefined) return -1;
		return tb - ta;
	});
}

/** Never throws: without a token, or on failure, returns []. */
export async function loadGuestbook(
	site: URL,
	options: { token?: string; fetch?: typeof fetch },
): Promise<GuestbookEntry[]> {
	const lists = await Promise.all(
		guestbookTargets(site).map((target) => fetchMentions(target, options)),
	);
	return toGuestbookEntries(lists.flat());
}
