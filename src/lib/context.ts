import { getContext } from 'svelte';
import type * as PIXI3D from '@pixi/3d';

export interface ViewContext {
  view: PIXI3D.View3D;
}
export interface RootContext {
  container: PIXI3D.Container3D;
}
export interface CameraContext {
  camera: PIXI3D.Camera3D;
}
export interface Container3DContext {
  container: PIXI3D.Container3D;
}

export function getView3D() {
  return getContext<ViewContext>('pixi/3d/view');
}

export function getRoot3D() {
  return getContext<RootContext>('pixi/3d/root');
}

export function getCamera3D() {
  return getContext<CameraContext>('pixi/3d/camera');
}

export function getContainer3D() {
  return getContext<Container3DContext>('pixi/3d/container');
}
