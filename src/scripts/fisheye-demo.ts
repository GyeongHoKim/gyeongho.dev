import type { GhSlider } from "@ghds/web-components/slider";
import { animate } from "motion";
import {
	type Camera,
	DEFAULT_CAMERA,
	DEFAULT_MODE,
	type FisheyeMode,
	PAN_LIMIT,
	TILT_LIMIT,
	ZOOM,
} from "./fisheye-config";
import { arrowTurn } from "./fisheye-keys";
import { clamp } from "./math";
import { playOrShowControls, prefersReducedMotion } from "./media";

type FisheyeModule = typeof import("@gyeonghokim/fisheye.js");
type FisheyeInstance = InstanceType<FisheyeModule["Fisheye"]>;
type DeckCard = "live" | "product";

const FRONT = { x: 0, y: 0, rotate: 0, scale: 1 };
const BACK = { x: 28, y: 22, rotate: 3, scale: 0.94 };
const SWAP_MID = { x: -220, y: -28, rotate: -10, scale: 0.97 };
const SWAP_OUT = { duration: 0.6, ease: "easeInOut" } as const;
const SWAP_IN = {
	type: "spring",
	stiffness: 260,
	damping: 24,
	delay: 0.12,
} as const;
const TUCK_BEHIND_DELAY_MS = 260;
const DRAG_DEGREES_PER_PIXEL = 0.25;
const PANE_DIVIDER_WIDTH = 4;

// Calibration from the fisheye.js example (test_cases.json), measured on 3264x3264 frames.
const CALIBRATION_FRAME_SIZE = 3264;
const LENS = { fx: 991, fy: 991, cx: 1612, cy: 1617 };
const DISTORTION: Record<
	Camera,
	{ k1: number; k2: number; k3: number; k4: number }
> = {
	cam1: { k1: 0.03562009, k2: -0.02587979, k3: 0.00564249, k4: -0.00107043 },
	cam2: { k1: 0.02494321, k2: 0.0049985, k3: -0.01754164, k4: 0.00455207 },
};

const isRectilinear = (mode: FisheyeMode) => mode === "ptz" || mode === "pane";

function setPressed(el: HTMLElement, on: boolean) {
	el.setAttribute("variant", on ? "primary" : "neutral");
	el.setAttribute("aria-pressed", String(on));
}

const root = document.querySelector<HTMLElement>("[data-fisheye-demo]");
if (root) setup(root);

function setup(root: HTMLElement) {
	const reducedMotion = prefersReducedMotion();
	const hasGpu = "gpu" in navigator && Boolean(navigator.gpu);
	const deck = initDeck(root, reducedMotion, hasGpu ? "live" : "product");
	if (hasGpu) void initLive(root, deck);
}

/** Two stacked cards: the front one lies flat, the other peeks out bottom-right. */
function initDeck(root: HTMLElement, reducedMotion: boolean, first: DeckCard) {
	const cards = new Map(
		[...root.querySelectorAll<HTMLElement>("[data-deck-card]")].map((el) => [
			el.dataset.deckCard as DeckCard,
			el,
		]),
	);
	const tabs = [...root.querySelectorAll<HTMLElement>("[data-deck-tab]")];
	const place = (el: HTMLElement, p: typeof FRONT) => {
		el.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.rotate}deg) scale(${p.scale})`;
	};

	let front = first;
	let zTimer: number | undefined;

	const video = root.querySelector<HTMLVideoElement>("[data-product-video]");
	const toggle = root.querySelector<HTMLElement>("[data-product-toggle]");
	if (video && toggle) {
		const label = () => {
			toggle.textContent =
				(video.paused ? toggle.dataset.play : toggle.dataset.pause) ?? "";
		};
		video.addEventListener("play", label);
		video.addEventListener("pause", label);
		toggle.addEventListener("click", () => {
			if (video.paused) void video.play().catch(() => {});
			else video.pause();
		});
		label();
	}

	function syncVideo() {
		if (!video) return;
		if (front !== "product") {
			video.pause();
			return;
		}
		if (!reducedMotion) video.currentTime = 0;
		playOrShowControls(video, reducedMotion);
	}

	function apply(previous: DeckCard | null) {
		for (const [id, el] of cards) {
			const isFront = id === front;
			el.querySelector<HTMLElement>("gh-card")?.toggleAttribute(
				"inert",
				!isFront,
			);
			el.querySelector<HTMLElement>("[data-bring]")?.toggleAttribute(
				"hidden",
				isFront,
			);
			if (previous === null || reducedMotion) {
				el.dataset.state = isFront ? "front" : "back";
				place(el, isFront ? FRONT : BACK);
			} else if (id === previous) {
				animate(
					el,
					{
						x: [FRONT.x, SWAP_MID.x, BACK.x],
						y: [FRONT.y, SWAP_MID.y, BACK.y],
						rotate: [FRONT.rotate, SWAP_MID.rotate, BACK.rotate],
						scale: [FRONT.scale, SWAP_MID.scale, BACK.scale],
					},
					SWAP_OUT,
				);
			} else {
				animate(el, FRONT, SWAP_IN);
			}
		}
		for (const tab of tabs) setPressed(tab, tab.dataset.deckTab === front);
		syncVideo();
	}

	function bringToFront(id: DeckCard) {
		if (front === id) return;
		const previous = front;
		front = id;
		apply(previous);
		clearTimeout(zTimer);
		zTimer = window.setTimeout(
			() => {
				for (const [cardId, el] of cards)
					el.dataset.state = cardId === front ? "front" : "back";
			},
			reducedMotion ? 0 : TUCK_BEHIND_DELAY_MS,
		);
	}

	for (const tab of tabs)
		tab.addEventListener("click", () =>
			bringToFront(tab.dataset.deckTab as DeckCard),
		);
	for (const button of root.querySelectorAll<HTMLElement>("[data-bring]"))
		button.addEventListener("click", () =>
			bringToFront(button.dataset.bring as DeckCard),
		);
	apply(null);
	return { bringToFront, isFront: (id: DeckCard) => front === id };
}

function queryLiveParts(root: HTMLElement) {
	const canvas = root.querySelector<HTMLCanvasElement>("[data-canvas]");
	const ctx = canvas?.getContext("2d");
	const status = root.querySelector<HTMLElement>("[data-status]");
	const hint = root.querySelector<HTMLElement>("[data-hint-text]");
	const zoomRow = root.querySelector<HTMLElement>("[data-zoom-row]");
	const slider = root.querySelector<GhSlider>("gh-slider");
	const fallback = root.querySelector<HTMLElement>("[data-fisheye-fallback]");
	if (!canvas || !ctx || !status || !hint || !zoomRow || !slider || !fallback)
		return null;
	return { canvas, ctx, status, hint, zoomRow, slider, fallback };
}

async function initLive(root: HTMLElement, deck: ReturnType<typeof initDeck>) {
	const parts = queryLiveParts(root);
	if (!parts) return;
	const { canvas, ctx, status, hint, zoomRow, slider, fallback } = parts;
	const modeButtons = [...root.querySelectorAll<HTMLElement>("[data-mode]")];
	const camButtons = [...root.querySelectorAll<HTMLElement>("[data-cam]")];
	const liveParts = [...root.querySelectorAll<HTMLElement>("[data-live]")];

	const state = {
		mode: DEFAULT_MODE,
		cam: DEFAULT_CAMERA,
		pan: 0,
		tilt: 0,
		zoom: ZOOM.min as number,
		dragged: false,
		ready: false,
	};
	const bitmaps = new Map<Camera, ImageBitmap>();
	let fisheye: FisheyeInstance | null = null;
	let Fisheye: FisheyeModule["Fisheye"];
	let needsRebuild = true;
	let busy = false;
	let pending = false;
	let failed = false;

	async function bitmapFor(cam: Camera) {
		const cached = bitmaps.get(cam);
		if (cached) return cached;
		const response = await fetch(root.dataset[cam] ?? "");
		const bitmap = await createImageBitmap(await response.blob());
		bitmaps.set(cam, bitmap);
		return bitmap;
	}

	function options(width: number, height: number) {
		const sx = width / CALIBRATION_FRAME_SIZE;
		const sy = height / CALIBRATION_FRAME_SIZE;
		const fx = LENS.fx * sx;
		const fy = LENS.fy * sy;
		const projection = isRectilinear(state.mode)
			? ({
					kind: "rectilinear",
					mode: "manual",
					newFx: fx,
					newFy: fy,
					newCx: width / 2,
					newCy: height / 2,
				} as const)
			: ({ kind: state.mode } as const);
		return {
			fx,
			fy,
			cx: LENS.cx * sx,
			cy: LENS.cy * sy,
			...DISTORTION[state.cam],
			width,
			height,
			balance: 0,
			fovScale: 1,
			projection,
			...(state.mode === "ptz"
				? { ptz: { pan: state.pan, tilt: state.tilt, zoom: state.zoom } }
				: {}),
			...(state.mode === "pane" ? { pane: { kind: "4pane" as const } } : {}),
		};
	}

	function draw(result: VideoFrame | VideoFrame[]) {
		const frames = Array.isArray(result) ? result : [result];
		const W = canvas.width;
		const H = canvas.height;
		const quad = frames.length === 4;
		ctx.fillStyle = getComputedStyle(canvas).backgroundColor;
		ctx.fillRect(0, 0, W, H);
		const cells = quad
			? [
					[0, 0],
					[W / 2, 0],
					[0, H / 2],
					[W / 2, H / 2],
				].map(([x, y]) => [x, y, W / 2, H / 2] as const)
			: [[0, 0, W, H] as const];
		const cover = isRectilinear(state.mode);
		frames.forEach((frame, i) => {
			const cell = cells[i];
			if (!cell) return;
			const [cx, cy, cw, ch] = cell;
			const fw = frame.displayWidth;
			const fh = frame.displayHeight;
			const scale = cover
				? Math.max(cw / fw, ch / fh)
				: Math.min(cw / fw, ch / fh);
			ctx.save();
			ctx.beginPath();
			ctx.rect(cx, cy, cw, ch);
			ctx.clip();
			ctx.drawImage(
				frame,
				cx + (cw - fw * scale) / 2,
				cy + (ch - fh * scale) / 2,
				fw * scale,
				fh * scale,
			);
			ctx.restore();
		});
		if (quad) {
			ctx.strokeStyle = getComputedStyle(root).getPropertyValue(
				"--sys-color-bg-canvas",
			);
			ctx.lineWidth = PANE_DIVIDER_WIDTH;
			ctx.beginPath();
			ctx.moveTo(W / 2, 0);
			ctx.lineTo(W / 2, H);
			ctx.moveTo(0, H / 2);
			ctx.lineTo(W, H / 2);
			ctx.stroke();
		}
		for (const frame of frames) frame.close();
	}

	function updateUi() {
		const exploring = state.mode === "ptz";
		zoomRow.toggleAttribute("hidden", !exploring);
		canvas.toggleAttribute("data-grabbable", exploring);
		status.textContent = exploring
			? `pan ${Math.round(state.pan)}° · tilt ${Math.round(state.tilt)}° · ${state.zoom.toFixed(1)}×`
			: `WebGPU · ${state.mode}`;
		hint.toggleAttribute(
			"hidden",
			state.ready && !(exploring && !state.dragged),
		);
		hint.textContent =
			(state.ready ? root.dataset.hint : root.dataset.loading) ?? "";
		for (const el of modeButtons)
			setPressed(el, el.dataset.mode === state.mode);
		for (const el of camButtons)
			el.setAttribute("aria-pressed", String(el.dataset.cam === state.cam));
	}

	function giveUp(error: unknown) {
		console.warn("[fisheye] falling back to the still photo", error);
		failed = true;
		fisheye?.destroy();
		fisheye = null;
		for (const el of liveParts) el.hidden = true;
		fallback.removeAttribute("hidden");
		if (deck.isFront("live")) deck.bringToFront("product");
		status.textContent = root.dataset.statusFallback ?? "";
	}

	// Runs one undistort at a time. Changes made meanwhile are merged into a
	// single follow-up run.
	async function render(rebuild: boolean) {
		if (rebuild) needsRebuild = true;
		if (busy) {
			pending = true;
			return;
		}
		busy = true;
		let input: VideoFrame | null = null;
		try {
			const bitmap = await bitmapFor(state.cam);
			const opts = options(bitmap.width, bitmap.height);
			if (!fisheye || needsRebuild) {
				fisheye?.destroy();
				fisheye = new Fisheye(opts);
				needsRebuild = false;
			} else {
				fisheye.updateConfig(opts);
			}
			input = new VideoFrame(bitmap, { timestamp: 0 });
			const result = await fisheye.undistort(input);
			input.close();
			input = null;
			draw(result);
			state.ready = true;
			updateUi();
		} catch (error) {
			input?.close();
			giveUp(error);
		} finally {
			busy = false;
			if (pending && !failed) {
				pending = false;
				void render(false);
			}
		}
	}

	try {
		({ Fisheye } = await import("@gyeonghokim/fisheye.js"));
	} catch (error) {
		giveUp(error);
		return;
	}

	for (const el of liveParts) el.hidden = false;
	zoomRow.hidden = false;
	fallback.hidden = true;
	updateUi();

	let drag: { x: number; y: number; pan: number; tilt: number } | null = null;
	canvas.addEventListener("pointerdown", (e) => {
		if (state.mode !== "ptz") return;
		drag = { x: e.clientX, y: e.clientY, pan: state.pan, tilt: state.tilt };
		canvas.setPointerCapture(e.pointerId);
		canvas.toggleAttribute("data-grabbing", true);
	});
	canvas.addEventListener("pointermove", (e) => {
		if (!drag) return;
		const k = DRAG_DEGREES_PER_PIXEL / state.zoom;
		let pan = drag.pan - (e.clientX - drag.x) * k;
		if (pan > PAN_LIMIT) pan -= 2 * PAN_LIMIT;
		if (pan < -PAN_LIMIT) pan += 2 * PAN_LIMIT;
		state.pan = pan;
		state.tilt = clamp(
			drag.tilt + (e.clientY - drag.y) * k,
			-TILT_LIMIT,
			TILT_LIMIT,
		);
		state.dragged = true;
		updateUi();
		void render(false);
	});
	const release = () => {
		drag = null;
		canvas.removeAttribute("data-grabbing");
	};
	canvas.addEventListener("pointerup", release);
	canvas.addEventListener("pointercancel", release);
	canvas.addEventListener("keydown", (e) => {
		if (state.mode !== "ptz") return;
		const turned = arrowTurn(state, e.key);
		if (turned) {
			state.pan = turned.pan;
			state.tilt = turned.tilt;
		} else if (e.key === "+" || e.key === "=")
			state.zoom = clamp(state.zoom + ZOOM.keyStep, ZOOM.min, ZOOM.max);
		else if (e.key === "-")
			state.zoom = clamp(state.zoom - ZOOM.keyStep, ZOOM.min, ZOOM.max);
		else return;
		e.preventDefault();
		state.dragged = true;
		slider.value = state.zoom;
		updateUi();
		void render(false);
	});
	// gh-slider fires two input events per change with the same value, so
	// ignore the repeat.
	slider.addEventListener("input", () => {
		const zoom = Number(slider.value);
		if (zoom === state.zoom) return;
		state.zoom = zoom;
		updateUi();
		void render(false);
	});
	for (const el of modeButtons)
		el.addEventListener("click", () => {
			const mode = el.dataset.mode as FisheyeMode;
			if (mode === state.mode) return;
			state.mode = mode;
			updateUi();
			void render(true);
		});
	for (const el of camButtons)
		el.addEventListener("click", () => {
			const cam = el.dataset.cam as Camera;
			if (cam === state.cam) return;
			state.cam = cam;
			updateUi();
			void render(true);
		});

	void render(true);
}
