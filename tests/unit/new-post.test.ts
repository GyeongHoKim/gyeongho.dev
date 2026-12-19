import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, expect, test } from "vitest";
import {
	createPost,
	NewPostError,
	postFilePath,
	postTemplate,
} from "../../src/lib/new-post";

const roots: string[] = [];
async function emptyRoot() {
	const root = await mkdtemp(join(tmpdir(), "new-post-"));
	roots.push(root);
	return root;
}
afterEach(async () => {
	for (const root of roots.splice(0))
		await rm(root, { recursive: true, force: true });
});

test("the template is a draft dated the local day", () => {
	// East of UTC, 00:30 local time is still the previous day in UTC.
	const text = postTemplate("ko", new Date(2027, 0, 5, 0, 30));
	expect(text).toContain("pubDate: 2027-01-05");
	expect(text).toContain("draft: true");
});

test("createPost writes the template and never overwrites a post", async () => {
	const root = await emptyRoot();
	const date = new Date(2027, 0, 5);
	const file = await createPost(root, "my-post", "ko", date);
	expect(file).toBe(postFilePath("my-post", "ko"));
	expect(await readFile(join(root, file), "utf8")).toContain("draft: true");

	await writeFile(join(root, file), "my draft");
	await expect(createPost(root, "my-post", "ko", date)).rejects.toThrow(
		NewPostError,
	);
	expect(await readFile(join(root, file), "utf8")).toBe("my draft");
});

test("createPost writes nothing for a bad slug or language", async () => {
	const root = await emptyRoot();
	const date = new Date(2027, 0, 5);
	for (const slug of ["", "Bad", "a_b", "a--b", "-a", "a-", "../escape", "글"])
		await expect(createPost(root, slug, "ko", date)).rejects.toThrow(
			NewPostError,
		);
	await expect(createPost(root, "my-post", "fr", date)).rejects.toThrow(
		NewPostError,
	);
	expect(await readdir(root)).toEqual([]);
});
