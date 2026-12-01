/**
 * 034 D6 — the editor's way into the 3D export: one dynamic import that pulls
 * the scene loader and the capturer into the diorama chunk.
 */
export { loadDioramaScene } from './sceneSource';
export { createCapturer } from './capture';
export type { Capturer, ShotParams } from './capture';
export { DEFAULT_CAMERA, adjustCamera } from './cameraControl';
export type { CameraAction, CameraState } from './cameraControl';
export { LIGHT_ORDER, readLightPref } from './lightPresets';
export type { LightId } from './lightPresets';
export { readLabelPref } from './labelPref';
export { shootShareCover } from './shareCover';
