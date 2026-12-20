import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { blogSource } from "./lib/blog-source";
import { postSchema } from "./lib/post-schema";

const blog = defineCollection({
	loader: glob({ base: blogSource, pattern: "**/*.{md,mdx}" }),
	schema: postSchema,
});

export const collections = { blog };
