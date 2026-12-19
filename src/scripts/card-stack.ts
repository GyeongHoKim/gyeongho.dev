import { animate } from "motion";
import { clamp } from "./math";
import { playOrShowControls } from "./media";

interface CardStackOptions {
	reducedMotion: boolean;
}

const SCROLL_FALLBACK_MS = 4000;
const CENTER_BAND = "-45% 0px -45% 0px";
const FALLBACK_VIEWPORT_HEIGHT = 800;
/** A step starts counting when its top reaches this fraction of the viewport. */
const STEP_START = 0.7;
/** Fraction of its own height a step scrolls to reach full progress. */
const STEP_SPAN = 0.9;
const BACK_SCALE = 0.97;
const ENTER = { type: "spring", visualDuration: 0.4, bounce: 0.15 } as const;
const LEAVE = { duration: 0.2, ease: "easeOut" } as const;

const clamp01 = (value: number) => clamp(value, 0, 1);

const q = <T extends HTMLElement>(root: ParentNode, selector: string) =>
	root.querySelector<T>(selector);
const qa = <T extends HTMLElement>(root: ParentNode, selector: string) => [
	...root.querySelectorAll<T>(selector),
];

/**
 * Fired on a card whenever the scroll position of its step changes. Only cards
 * holding a `[data-step-progress]` element get it. Read the value with `stepProgress`.
 */
export const STEP_PROGRESS = "stepprogress";

export function stepProgress(card: HTMLElement): number {
	return Number(card.dataset.stepProgress ?? 0);
}

/**
 * Scroll showcase: the step list on one side, a stack of screens on the other.
 * The step in the middle of the viewport brings its screen to the front.
 * With reduced motion the screens swap and the page jumps without any animation.
 */
export function initCardStack(
	root: HTMLElement,
	options: CardStackOptions,
): void {
	const { reducedMotion } = options;
	const steps = qa(root, "[data-step]");
	const cards = qa(root, "[data-card]");
	const count = Math.min(steps.length, cards.length);
	if (count === 0) return;

	const url = q(root, "[data-url]");
	const title = q(root, "[data-title]");
	const counter = q(root, "[data-counter]");
	const progress = q(document, "[data-progress]");

	let active = -1;
	let buttonScrolling = false;
	let buttonScrollTimer: number | undefined;

	function show(index: number) {
		if (index === active) return;
		const previous = active;
		active = index;
		cards.forEach((card, i) => {
			const on = i === index;
			card.dataset.state = on ? "front" : "back";
			card.toggleAttribute("inert", !on);
			if (reducedMotion || previous === -1) {
				card.style.opacity = on ? "1" : "0";
				card.style.transform = on ? "none" : `scale(${BACK_SCALE})`;
			} else if (on) {
				animate(
					card,
					{ opacity: 1, transform: "scale(1) translateY(0px)" },
					ENTER,
				);
			} else if (i === previous) {
				animate(
					card,
					{ opacity: 0, transform: `scale(${BACK_SCALE}) translateY(-12px)` },
					LEAVE,
				);
			}
		});
		steps.forEach((step, i) => {
			step.toggleAttribute("data-active", i === index);
		});
		cards.forEach((card, i) => {
			const video = card.querySelector<HTMLVideoElement>("[data-card-video]");
			if (!video) return;
			if (i === index) playOrShowControls(video, reducedMotion);
			else video.pause();
		});
		const card = cards[index];
		if (url) url.textContent = card.dataset.cardUrl ?? "";
		if (title) title.textContent = card.dataset.cardTitle ?? "";
		if (counter) counter.textContent = `${index + 1} / ${count}`;
	}

	function go(index: number) {
		const target = (index + count) % count;
		show(target);
		buttonScrolling = true;
		clearTimeout(buttonScrollTimer);
		const release = () => {
			buttonScrolling = false;
			clearTimeout(buttonScrollTimer);
			window.removeEventListener("scrollend", release);
		};
		window.addEventListener("scrollend", release, { once: true });
		// Fallback for browsers without scrollend. Long enough for a smooth
		// scroll across the whole list.
		buttonScrollTimer = window.setTimeout(release, SCROLL_FALLBACK_MS);
		const startY = window.scrollY;
		steps[target].scrollIntoView({
			behavior: reducedMotion ? "auto" : "smooth",
			block: "center",
		});
		// Already centered: nothing scrolls, so scrollend never fires.
		requestAnimationFrame(() => {
			if (window.scrollY === startY && !reducedMotion) {
				requestAnimationFrame(() => {
					if (window.scrollY === startY) release();
				});
			}
		});
	}

	q(root, "[data-prev]")?.addEventListener("click", () => go(active - 1));
	q(root, "[data-next]")?.addEventListener("click", () => go(active + 1));

	if (typeof IntersectionObserver !== "undefined") {
		const observer = new IntersectionObserver(
			(entries) => {
				if (buttonScrolling) return;
				for (const entry of entries)
					if (entry.isIntersecting)
						show(steps.indexOf(entry.target as HTMLElement));
			},
			{ rootMargin: CENTER_BAND },
		);
		for (const step of steps) observer.observe(step);
	}

	const tracked = cards
		.slice(0, count)
		.map((card, i) => ({ card, step: steps[i] }))
		.filter(({ card }) => card.querySelector("[data-step-progress]"));
	let frame = 0;
	function onScroll() {
		if (frame) return;
		frame = requestAnimationFrame(() => {
			frame = 0;
			const doc = document.documentElement;
			const vh = window.innerHeight || FALLBACK_VIEWPORT_HEIGHT;
			if (progress) {
				const max = Math.max(1, doc.scrollHeight - vh);
				progress.style.transform = `scaleX(${clamp01(window.scrollY / max)})`;
			}
			for (const { card, step } of tracked) {
				const rect = step.getBoundingClientRect();
				card.dataset.stepProgress = String(
					clamp01((vh * STEP_START - rect.top) / (rect.height * STEP_SPAN)),
				);
				card.dispatchEvent(new CustomEvent(STEP_PROGRESS));
			}
		});
	}
	window.addEventListener("scroll", onScroll, { passive: true });

	root.dataset.ready = "";
	show(0);
	onScroll();
}
