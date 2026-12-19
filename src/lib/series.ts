import type { Locale } from "../i18n";

/** Front matter values. They double as filter keys, so they stay the same in every locale. */
export const SERIES = [
	"FishEye",
	"미디어 서버",
	"ONVIF",
	"GPGPU(WebGPU)",
	"브라우저 플레이어",
	"회고",
] as const;
export type Series = (typeof SERIES)[number];

export const DEMO_SERIES: Series = "FishEye";

const EN_LABELS: Partial<Record<Series, string>> = {
	"미디어 서버": "Media server",
	"브라우저 플레이어": "Browser player",
	회고: "Retrospective",
};

export function seriesLabel(series: Series, locale: Locale): string {
	return locale === "en" ? (EN_LABELS[series] ?? series) : series;
}
