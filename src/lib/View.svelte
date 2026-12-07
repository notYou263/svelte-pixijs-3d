<script lang="ts">
  import * as PIXI3D from '@pixi/3d';
  import { getContainer } from 'svelte-pixijs';
  import { setContext, onMount, untrack, type Snippet } from 'svelte';
  import { createApplyProps } from './util/props.js';
  import { parseVector3, type Vector3Like } from './util/data-types.js';
  import type { ViewContext, RootContext, CameraContext } from './context.js';

  interface Props {
    instance?: PIXI3D.View3D;
    autoResize?: boolean;
    shadowQuality?: 'low' | 'medium' | 'high' | 'ultra';
    shadowFilter?: 'hard' | 'pcf' | 'pcf-high';
    environment?: any;
    toneMapping?: 'none' | 'aces';
    background?: number | string;
    cameraPosition?: Vector3Like;
    cameraLookAt?: Vector3Like;
    cameraFov?: number;
    width?: number;
    height?: number;
    x?: number;
    y?: number;
    alpha?: number;
    visible?: boolean;
    oncreated?: (detail: { instance: PIXI3D.View3D }) => void;
    children?: Snippet;
    [key: string]: any;
  }

  let {
    instance: instanceProp = $bindable(),
    autoResize = true,
    shadowQuality,
    shadowFilter,
    environment,
    toneMapping,
    background,
    cameraPosition,
    cameraLookAt,
    cameraFov,
    width,
    height,
    x,
    y,
    alpha,
    visible,
    oncreated,
    children,
    ...restProps
}: Props = $props();

  let instance = untrack(
    () => {
      const view =
        instanceProp ??
        new PIXI3D.View3D({
          autoResize,
          shadowQuality,
          environment,
          toneMapping,
          background,
        });

      if (shadowFilter !== undefined) {
        view.shadowFilter = shadowFilter;
      }

      if (cameraPosition !== undefined) {
        parseVector3(cameraPosition, view.camera.position);
      } else {
        view.camera.position.set(0, 4, 10);
      }

      if (cameraLookAt !== undefined) {
        const target = parseVector3(cameraLookAt);
        view.camera.lookAt(target);
      } else {
        view.camera.lookAt({ x: 0, y: 0.5, z: 0 });
      }

      if (cameraFov !== undefined) {
        view.camera.fov = cameraFov;
      }

      return view;
    }
  );
  if (instanceProp === undefined) instanceProp = instance;
  export { instance };

  const parentContainerCtx = getContainer?.();
  const parentContainer = parentContainerCtx?.container;

  if (parentContainer && parentContainer.children.indexOf(instance) === -1) {
    parentContainer.addChild(instance);
  }

  setContext<ViewContext>('pixi/3d/view', { view: instance });
  setContext<RootContext>('pixi/3d/root', { container: instance.root });
  setContext<CameraContext>('pixi/3d/camera', { camera: instance.camera });

  const cb = untrack(() => oncreated);
  if (cb) cb({ instance });

  const { applyProp } = createApplyProps<PIXI3D.View3D, Props>(instance);

  $effect(() => applyProp('width', width));
  $effect(() => applyProp('height', height));
  $effect(() => applyProp('x', x));
  $effect(() => applyProp('y', y));
  $effect(() => applyProp('alpha', alpha));
  $effect(() => applyProp('visible', visible));
  $effect(() => applyProp('autoResize', autoResize));
  $effect(() => applyProp('shadowQuality', shadowQuality));
  $effect(() => applyProp('shadowFilter', shadowFilter));
  $effect(() => applyProp('environment', environment));
  $effect(() => applyProp('toneMapping', toneMapping));
  $effect(() => applyProp('background', background));

  const eventListeners = Object.keys(restProps)
    .filter((key) => key.startsWith('on'))
    .map((key) => ({
      eventName: key.slice(2).toLowerCase(),
      listener: restProps[key],
    }));

  eventListeners.forEach(({ eventName, listener }) => {
    instance.on(eventName, listener);
  });

  let _instance = instance;
  let _parent = parentContainer;

  onMount(() => {
    return () => {
      eventListeners.forEach(({ eventName, listener }) => {
        _instance.off(eventName, listener);
      });
      _parent?.removeChild(_instance);
      _instance.destroy();
    };
  });
</script>

{#if children}
  {@render children()}
{/if}
