import type { GhButton } from "@ghds/web-components/button";

const DONE_LABEL_MS = 3000;

/**
 * Copies the text of `source` when `button` is pressed and reports the result
 * in `note`, a live region. Without clipboard access the text is selected so
 * it can be copied by hand.
 */
export function initCopy(
	button: GhButton,
	source: HTMLElement,
	note: HTMLElement,
	labels: { done: string; note: string; fail: string },
): void {
	const idle = button.textContent;
	button.addEventListener("click", async () => {
		try {
			await navigator.clipboard.writeText(source.textContent ?? "");
		} catch {
			getSelection()?.selectAllChildren(source);
			note.textContent = labels.fail;
			return;
		}
		button.textContent = labels.done;
		note.textContent = labels.note;
		setTimeout(() => {
			button.textContent = idle;
		}, DONE_LABEL_MS);
	});
}
