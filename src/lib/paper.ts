import type { CardTilt, CardTone } from "@ghds/web-components/card";

// 6 tones and 5 tilts are coprime, so a tone and tilt pair repeats only every 30 notes.
const TONES: readonly CardTone[] = [
	"warning",
	"primary",
	"success",
	"danger",
	"info",
	"neutral",
];
const TILTS: readonly CardTilt[] = ["right", "left", "right", "left", "none"];

export const BLOGROLL_TONES: readonly CardTone[] = [
	"primary",
	"warning",
	"danger",
	"success",
	"info",
];
export const BLOGROLL_TILTS: readonly CardTilt[] = ["left", "right", "left"];
export const BUTTON_WALL_TONES: readonly CardTone[] = [
	"warning",
	"success",
	"danger",
	"info",
	"primary",
];
export const TALK_COVER_TILTS_DEG: readonly number[] = [-1.5, 1, -0.5, 1.5];

export function cycle<T>(list: readonly T[], index: number): T {
	return list[index % list.length] as T;
}

export function paperFor(index: number): { tone: CardTone; tilt: CardTilt } {
	return { tone: cycle(TONES, index), tilt: cycle(TILTS, index) };
}
