export function prefersReducedMotion(): boolean {
	return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Shows the native controls instead when motion is reduced or autoplay is blocked. */
export function playOrShowControls(
	video: HTMLVideoElement,
	reducedMotion: boolean,
): void {
	if (reducedMotion) {
		video.controls = true;
		return;
	}
	video.play().catch(() => {
		video.controls = true;
	});
}
