import type { Locale } from "../i18n";
import type { Localized } from "./localized";

export const TALK_TYPES = ["seminar", "award"] as const;
export type TalkType = (typeof TALK_TYPES)[number];

export interface Talk {
	type: TalkType;
	title: Localized;
	host: Localized;
	role?: Localized;
	venue?: Localized;
	audience?: Localized;
	summary?: { before: Localized; code: string; after: Localized };
	date: string;
	/** "review" means the slides are still under confidentiality review and cannot be shared yet. */
	slides: "review" | { href: string } | null;
}

const forAudience: Record<Locale, (audience: string) => string> = {
	ko: (audience) => `${audience} 대상`,
	en: (audience) => audience,
};

export function talkEvent(talk: Talk, locale: Locale): string {
	const { host, venue, audience } = talk;
	return [
		host[locale],
		venue?.[locale],
		audience && forAudience[locale](audience[locale]),
	]
		.filter(Boolean)
		.join(" · ");
}

export function talkHostLine(talk: Talk, locale: Locale): string {
	return talk.role
		? `${talk.host[locale]} (${talk.role[locale]})`
		: talk.host[locale];
}

export function slidesHref(talk: Talk): string | null {
	return talk.slides === null || talk.slides === "review"
		? null
		: talk.slides.href;
}

const IDIS_SEMINAR: Localized = {
	ko: "아이디스 사내 세미나",
	en: "IDIS in-house seminar",
};

/** Newest first. The first entry is featured on the Talks page. */
export const talks: Talk[] = [
	{
		type: "seminar",
		title: {
			ko: "프론트엔드 코어 라이브러리 소개, 개발 프로세스, CI/CD",
			en: "Frontend core library, development process, and CI/CD",
		},
		host: IDIS_SEMINAR,
		role: { ko: "주최·발표", en: "host and speaker" },
		venue: { ko: "9층 대회의실", en: "9th-floor main conference room" },
		audience: { ko: "연구 5팀 전원", en: "All of Research Team 5" },
		summary: {
			before: {
				ko: "프론트엔드 코어 라이브러리 ",
				en: "I introduced the frontend core library I built, ",
			},
			code: "@ids/*",
			after: {
				ko: "를 소개하고 개발 프로세스와 CI/CD를 설명했습니다.",
				en: ", and walked through our development process and CI/CD.",
			},
		},
		date: "2026.04.29",
		slides: "review",
	},
	{
		type: "seminar",
		title: { ko: "프론트엔드 테스트 전략", en: "Frontend testing strategy" },
		host: IDIS_SEMINAR,
		venue: { ko: "7층 중회의실", en: "7th-floor meeting room" },
		audience: {
			ko: "연구 5팀 프론트엔드 개발자",
			en: "Research Team 5 frontend developers",
		},
		date: "2024.11.13",
		slides: "review",
	},
	{
		type: "award",
		title: { ko: "해커톤 대상", en: "Hackathon Grand Prize" },
		host: { ko: "GDSC · Alpaco 해커톤", en: "GDSC · Alpaco Hackathon" },
		date: "2023.12",
		slides: null,
	},
];
