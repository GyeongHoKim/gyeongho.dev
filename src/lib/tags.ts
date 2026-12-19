import type { Locale } from "../i18n";

export const TAGS = {
	ko: ["WebGPU", "영상", "Go", "프론트엔드", "테스트", "오픈소스", "회고"],
	en: [
		"WebGPU",
		"Video",
		"Go",
		"Frontend",
		"Testing",
		"Open source",
		"Retrospective",
	],
} as const satisfies Record<Locale, readonly string[]>;

type Tag = (typeof TAGS)[Locale][number];

export const ALL_TAGS = [...new Set<Tag>([...TAGS.ko, ...TAGS.en])] as [
	Tag,
	...Tag[],
];
