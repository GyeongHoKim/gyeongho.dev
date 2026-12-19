import type { ImageMetadata } from "astro";

const images = import.meta.glob<ImageMetadata>(
	"../assets/portfolio/*.{jpg,jpeg,png,webp,avif}",
	{ eager: true, import: "default" },
);
const videos = import.meta.glob<string>("../assets/portfolio/*.{mp4,webm}", {
	eager: true,
	query: "?url",
	import: "default",
});

const fileNameOf = (path: string) => path.slice(path.lastIndexOf("/") + 1);

/** Throws on a missing file, so a typo in projects.json fails the build. */
function find<T>(files: Record<string, T>, name: string): T {
	const match = Object.entries(files).find(
		([path]) => fileNameOf(path) === name,
	);
	if (match) return match[1];
	const known = Object.keys(files).map(fileNameOf);
	throw new Error(
		`src/assets/portfolio/${name} does not exist. Files there: ${known.join(", ")}`,
	);
}

export const portfolioImage = (name: string): ImageMetadata =>
	find(images, name);

export const portfolioVideo = (name: string): string => find(videos, name);
