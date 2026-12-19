export const BLOG_DIR = "src/content/blog";
const TEST_BLOG_DIR = "tests/fixtures/blog";

export const isE2EBuild = process.env.E2E_BUILD === "1";

/** E2E builds read the test posts, so the real posts can change without breaking the tests. */
export const blogSource = isE2EBuild ? TEST_BLOG_DIR : BLOG_DIR;
