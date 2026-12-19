export const FISHEYE_DEMO_ID = "demo";

export const FISHEYE_MODES = [
	"ptz",
	"equirectangular",
	"cylindrical",
	"pane",
	"original",
] as const;
export type FisheyeMode = (typeof FISHEYE_MODES)[number];
export const DEFAULT_MODE: FisheyeMode = FISHEYE_MODES[0];

export const CAMERAS = ["cam1", "cam2"] as const;
export type Camera = (typeof CAMERAS)[number];
export const DEFAULT_CAMERA: Camera = CAMERAS[0];

export const ZOOM = { min: 1, max: 4, step: 0.1, keyStep: 0.2 } as const;

export const PAN_LIMIT = 180;
export const TILT_LIMIT = 90;
