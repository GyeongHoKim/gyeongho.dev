import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { blogSource } from "./lib/blog-source";
import { postSchema } from "./lib/post-schema";
import { RESUME_DIR } from "./lib/resume-path";
import { resumeSchema } from "./lib/resume-schema";

const blog = defineCollection({
	loader: glob({ base: blogSource, pattern: "**/*.{md,mdx}" }),
	schema: postSchema,
});

const resume = defineCollection({
	loader: glob({ base: RESUME_DIR, pattern: "*.md" }),
	schema: resumeSchema,
});

export const collections = { blog, resume };
