import { expect, it, vi } from "vitest";
import { loadGuestbook, toGuestbookEntries } from "../../src/lib/guestbook";
import type { Mention } from "../../src/lib/webmentions";

const mention = (
	type: Mention["type"],
	url: string,
	extra: Partial<Mention> = {},
): Mention => ({ type, url, author: { name: "A" }, ...extra });

it("keeps replies and mentions, one per source, newest first and undated last", () => {
	const entries = toGuestbookEntries([
		mention("like", "https://a.example/like"),
		mention("reply", "https://a.example/old", {
			text: "old",
			published: new Date("2026-01-01"),
		}),
		mention("mention", "https://a.example/undated", { text: "undated" }),
		mention("repost", "https://a.example/repost"),
		mention("reply", "https://a.example/new", {
			text: "new",
			published: new Date("2026-06-01"),
		}),
		mention("mention", "https://a.example/new", { text: "again" }),
	]);
	expect(entries.map((entry) => entry.text)).toEqual(["new", "old", "undated"]);
});

it("shows the source URL when a mention has no text", () => {
	const [entry] = toGuestbookEntries([
		mention("mention", "https://a.example/bare"),
	]);
	expect(entry.text).toBe("https://a.example/bare");
});

it("shows a source sent to both locale pages once", async () => {
	const site = new URL("https://gyeongho.dev");
	const fetchBoth = vi.fn(async () =>
		Response.json({
			children: [
				{
					"wm-property": "in-reply-to",
					url: "https://a.example/1",
					author: { name: "A" },
					content: { text: "hello" },
				},
			],
		}),
	);
	const entries = await loadGuestbook(site, {
		token: "token",
		fetch: fetchBoth as unknown as typeof fetch,
	});
	expect(entries).toHaveLength(1);
});
