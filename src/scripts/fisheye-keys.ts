import { PAN_LIMIT, TILT_LIMIT } from "./fisheye-config";
import { clamp } from "./math";

/** Degrees an arrow key turns the view at zoom 1. */
const DEGREES_PER_KEY = 5;

/**
 * The view after an arrow key, or null for any other key. A positive pan
 * looks right and a positive tilt looks up.
 */
export function arrowTurn(
	view: { pan: number; tilt: number; zoom: number },
	key: string,
): { pan: number; tilt: number } | null {
	const step = DEGREES_PER_KEY / view.zoom;
	switch (key) {
		case "ArrowLeft":
			return {
				pan: clamp(view.pan - step, -PAN_LIMIT, PAN_LIMIT),
				tilt: view.tilt,
			};
		case "ArrowRight":
			return {
				pan: clamp(view.pan + step, -PAN_LIMIT, PAN_LIMIT),
				tilt: view.tilt,
			};
		case "ArrowUp":
			return {
				pan: view.pan,
				tilt: clamp(view.tilt + step, -TILT_LIMIT, TILT_LIMIT),
			};
		case "ArrowDown":
			return {
				pan: view.pan,
				tilt: clamp(view.tilt - step, -TILT_LIMIT, TILT_LIMIT),
			};
		default:
			return null;
	}
}
