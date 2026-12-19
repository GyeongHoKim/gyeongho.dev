import type { GhToaster } from "@ghds/web-components/toaster";
import type { GhToggle } from "@ghds/web-components/toggle";
import { ALL } from "./filter";

const TOAST_DURATION_MS = 4000;

export function initTalkFilter(root: HTMLElement): void {
	const toggles = root.querySelectorAll<GhToggle>("[data-filter]");
	const items = root.querySelectorAll<HTMLElement>("[data-type]");
	for (const toggle of toggles) {
		toggle.addEventListener("change", () => {
			const filter = toggle.dataset.filter;
			for (const other of toggles) other.pressed = other === toggle;
			for (const item of items) {
				item.hidden = filter !== ALL && item.dataset.type !== filter;
			}
		});
	}
}

export function initReviewToast(
	toaster: GhToaster,
	triggers: Iterable<HTMLElement>,
): void {
	for (const trigger of triggers) {
		trigger.addEventListener("click", (event) => {
			event.preventDefault();
			toaster.show({
				message: trigger.dataset.message ?? "",
				variant: "info",
				duration: TOAST_DURATION_MS,
			});
		});
	}
}
