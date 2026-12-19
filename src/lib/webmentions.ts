import { truncate } from "./format";
import { SITE_NAME } from "./site";

export type Mention = {
	type: "like" | "repost" | "reply" | "mention";
	url: string;
	author: { name: string; url?: string; photo?: string };
	published?: Date;
	text?: string;
};

const WEBMENTION_HOST = "webmention.io";
export const WEBMENTION_ENDPOINT = `https://${WEBMENTION_HOST}/${SITE_NAME}/webmention`;
export const WEBMENTION_INFO_URL = "https://indieweb.org/Webmention";
const MENTIONS_API = `https://${WEBMENTION_HOST}/api/mentions.jf2`;
const PAGE_SIZE = 100;
const TIMEOUT_MS = 10_000;
const MAX_TEXT_LENGTH = 1000;

const TYPES: Record<string, Mention["type"]> = {
	"like-of": "like",
	"repost-of": "repost",
	"in-reply-to": "reply",
	"mention-of": "mention",
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === "object" && value !== null;

const str = (value: unknown): string | undefined =>
	typeof value === "string" && value !== "" ? value : undefined;

function httpUrl(value: unknown): string | undefined {
	const text = str(value);
	if (text === undefined || !URL.canParse(text)) return undefined;
	const { protocol } = new URL(text);
	return protocol === "http:" || protocol === "https:" ? text : undefined;
}

/** Only avatars from webmention.io's proxy, so visitors never contact a host the sender picked. */
function proxiedPhoto(value: unknown): string | undefined {
	const url = httpUrl(value);
	if (url === undefined) return undefined;
	const { protocol, hostname } = new URL(url);
	const proxied =
		hostname === WEBMENTION_HOST || hostname.endsWith(`.${WEBMENTION_HOST}`);
	return protocol === "https:" && proxied ? url : undefined;
}

function parseMention(entry: unknown): Mention | undefined {
	if (!isRecord(entry)) return undefined;
	const property = str(entry["wm-property"]);
	const type = property === undefined ? undefined : TYPES[property];
	const url = httpUrl(entry.url);
	if (type === undefined || url === undefined) return undefined;
	const author = isRecord(entry.author) ? entry.author : {};
	const mention: Mention = {
		type,
		url,
		author: { name: str(author.name) ?? new URL(url).hostname },
	};
	const authorUrl = httpUrl(author.url);
	if (authorUrl) mention.author.url = authorUrl;
	const photo = proxiedPhoto(author.photo);
	if (photo) mention.author.photo = photo;
	const published = str(entry.published);
	if (published) {
		const date = new Date(published);
		if (!Number.isNaN(date.getTime())) mention.published = date;
	}
	const text = isRecord(entry.content) ? str(entry.content.text) : undefined;
	if (text) mention.text = truncate(text, MAX_TEXT_LENGTH);
	return mention;
}

/** Maps a webmention.io jf2 feed to mentions, skipping malformed entries. */
export function parseMentions(json: unknown): Mention[] {
	if (!isRecord(json) || !Array.isArray(json.children)) return [];
	return json.children.flatMap((entry) => parseMention(entry) ?? []);
}

/** Reads the first page only. Never throws: without a token, or on any failure, returns []. */
export async function fetchMentions(
	target: string,
	options: { token?: string; fetch?: typeof fetch },
): Promise<Mention[]> {
	const { token, fetch: doFetch = fetch } = options;
	if (!token) return [];
	try {
		const url = new URL(MENTIONS_API);
		url.searchParams.set("target", target);
		url.searchParams.set("token", token);
		url.searchParams.set("per-page", String(PAGE_SIZE));
		const response = await doFetch(url.href, {
			signal: AbortSignal.timeout(TIMEOUT_MS),
		});
		if (!response.ok) {
			console.warn(`${WEBMENTION_HOST} responded ${response.status}`);
			return [];
		}
		return parseMentions(await response.json());
	} catch (error) {
		console.warn(`${WEBMENTION_HOST} request failed`, error);
		return [];
	}
}
