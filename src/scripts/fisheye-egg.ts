import { animate } from "motion";

const CLICKS_TO_TOGGLE = 5;
const NAVIGATE_DELAY_MS = 400;
const TARGET_SCALE = 120;
const BEND_SECONDS = 1.2;
const MAP_SIZE = 128;
const NO_SHIFT = 128;
const MAX_SHIFT = 127;
const OPAQUE = 255;

interface Egg {
	click(): boolean;
	escape(): boolean;
	readonly active: boolean;
}

/** Counts logo clicks: the fifth click turns the effect on, the next one turns it off. */
function createEgg(): Egg {
	let count = 0;
	let active = false;
	const reset = () => {
		active = false;
		count = 0;
		return false;
	};
	return {
		click() {
			if (active) return reset();
			count += 1;
			if (count >= CLICKS_TO_TOGGLE) {
				active = true;
				count = 0;
			}
			return active;
		},
		escape: reset,
		get active() {
			return active;
		},
	};
}

/**
 * Displacement map for feDisplacementMap. R and G hold the x and y offsets.
 * Edge pixels sample from nearer the centre, so the middle bulges like a
 * fisheye lens.
 */
function barrelMap(): string | null {
	const canvas = document.createElement("canvas");
	canvas.width = MAP_SIZE;
	canvas.height = MAP_SIZE;
	const ctx = canvas.getContext("2d");
	if (!ctx) return null;
	const image = ctx.createImageData(MAP_SIZE, MAP_SIZE);
	for (let y = 0; y < MAP_SIZE; y++) {
		for (let x = 0; x < MAP_SIZE; x++) {
			const nx = (x / (MAP_SIZE - 1)) * 2 - 1;
			const ny = (y / (MAP_SIZE - 1)) * 2 - 1;
			const pull = (nx * nx + ny * ny) / 2;
			const i = (y * MAP_SIZE + x) * 4;
			image.data[i] = Math.round(NO_SHIFT - nx * pull * MAX_SHIFT);
			image.data[i + 1] = Math.round(NO_SHIFT - ny * pull * MAX_SHIFT);
			image.data[i + 2] = NO_SHIFT;
			image.data[i + 3] = OPAQUE;
		}
	}
	ctx.putImageData(image, 0, 0);
	return canvas.toDataURL("image/png");
}

export function initEgg(
	logo: HTMLElement,
	root: HTMLElement,
	options: { reducedMotion: boolean },
): void {
	if (options.reducedMotion) return;
	const feImage = document.querySelector<SVGElement>("#fisheye feImage");
	const displacement = document.querySelector<SVGElement>(
		"#fisheye feDisplacementMap",
	);
	if (!feImage || !displacement) return;

	const egg = createEgg();
	let timer: number | undefined;
	let animation: { stop(): void } | undefined;

	const setScale = (value: number) => {
		displacement.setAttribute("scale", String(value));
	};

	const show = (on: boolean) => {
		animation?.stop();
		if (!on) {
			root.removeAttribute("data-fisheye");
			setScale(0);
			return;
		}
		if (!feImage.getAttribute("href")) {
			const map = barrelMap();
			if (!map) return;
			feImage.setAttribute("href", map);
		}
		setScale(0);
		root.setAttribute("data-fisheye", "");
		animation = animate(0, TARGET_SCALE, {
			duration: BEND_SECONDS,
			ease: "easeOut",
			onUpdate: setScale,
		});
	};

	logo.addEventListener("click", (event) => {
		if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey)
			return;
		event.preventDefault();
		window.clearTimeout(timer);
		const wasActive = egg.active;
		const active = egg.click();
		if (active !== wasActive) {
			show(active);
			return;
		}
		timer = window.setTimeout(() => {
			window.location.href = (logo as HTMLAnchorElement).href;
		}, NAVIGATE_DELAY_MS);
	});

	document.addEventListener("keydown", (event) => {
		if (event.key !== "Escape" || !egg.active) return;
		egg.escape();
		show(false);
	});
}
