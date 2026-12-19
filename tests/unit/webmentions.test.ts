import { expect, it, vi } from "vitest";
import { fetchMentions, parseMentions } from "../../src/lib/webmentions";

it("maps jf2 entries and skips the ones it cannot use", () => {
	const mentions = parseMentions({
		type: "feed",
		children: [
			{ "wm-property": "like-of", url: "https://a.example/1" },
			{
				"wm-property": "in-reply-to",
				url: "https://b.example/2",
				author: { name: "B", url: "https://b.example" },
				published: "2026-11-01T00:00:00Z",
				content: { text: "nice" },
			},
			{ "wm-property": "repost-of", url: "https://c.example/3" },
			{ "wm-property": "mention-of", url: "https://d.example/4" },
			{ "wm-property": "bookmark-of", url: "https://e.example/5" },
			{ nonsense: true },
		],
	});
	expect(mentions.map((mention) => mention.type)).toEqual([
		"like",
		"reply",
		"repost",
		"mention",
	]);
	expect(mentions[1]).toMatchObject({
		text: "nice",
		author: { name: "B", url: "https://b.example" },
		published: new Date("2026-11-01T00:00:00Z"),
	});
	expect(mentions[3].author.name).toBe("d.example");
});

it("drops non-http links and unreadable dates", () => {
	const mentions = parseMentions({
		children: [
			{ "wm-property": "like-of", url: "javascript:alert(1)" },
			{
				"wm-property": "like-of",
				url: "https://a.example/1",
				author: {
					name: "A",
					url: "javascript:alert(1)",
					photo: "data:image/png;base64,AAAA",
				},
				published: "not a date",
			},
		],
	});
	expect(mentions).toEqual([
		{ type: "like", url: "https://a.example/1", author: { name: "A" } },
	]);
});

it("returns [] for anything that is not a feed", () => {
	expect(parseMentions(null)).toEqual([]);
	expect(parseMentions({ children: "x" })).toEqual([]);
});

it("returns [] without a token, or when the request fails", async () => {
	vi.spyOn(console, "warn").mockImplementation(() => {});
	const target = "https://gyeongho.dev/ko/blog/x/";
	const unused = vi.fn();
	const failing = vi.fn().mockResolvedValue(new Response("", { status: 500 }));
	const throwing = vi.fn().mockRejectedValue(new Error("offline"));

	expect(await fetchMentions(target, { fetch: unused })).toEqual([]);
	expect(unused).not.toHaveBeenCalled();
	expect(await fetchMentions(target, { token: "t", fetch: failing })).toEqual(
		[],
	);
	expect(await fetchMentions(target, { token: "t", fetch: throwing })).toEqual(
		[],
	);
});

it("asks for the mentions of the target with the token", async () => {
	const ok = vi.fn().mockResolvedValue(Response.json({ children: [] }));
	const target = "https://gyeongho.dev/ko/blog/x/";
	await fetchMentions(target, { token: "t", fetch: ok });
	const { searchParams } = new URL(ok.mock.calls[0][0]);
	expect(searchParams.get("target")).toBe(target);
	expect(searchParams.get("token")).toBe("t");
});
