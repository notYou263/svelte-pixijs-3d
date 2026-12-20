<script lang="ts">
  import * as PIXI3D from '@pixi/3d';
  import { getRoot3D, getContainer3D } from './context.js';
  import { onMount, setContext, untrack, type Snippet } from 'svelte';
  import { createApplyProps } from './util/props.js';
  import { parseVector3, type Vector3Like } from './util/data-types.js';
  import type { Container3DContext } from './context.js';

  interface Props {
    instance?: PIXI3D.Mesh3D;
    geometry?: PIXI3D.Geometry3D;
    material?: PIXI3D.Material3D;
    position?: Vector3Like;
    rotation?: Vector3Like;
    angle?: Vector3Like;
    scale?: Vector3Like;
    castShadow?: boolean;
    receiveShadow?: boolean;
    eventMode?: string;
    interactive?: boolean;
    visible?: boolean;
    name?: string;
    oncreated?: (detail: { instance: PIXI3D.Mesh3D }) => void;
    children?: Snippet;
    [key: string]: any;
  }

  let {
    instance: instanceProp = $bindable(),
    geometry,
    material,
    position,
    rotation,
    angle,
    scale,
    castShadow,
    receiveShadow,
    eventMode,
    interactive,
    visible,
    name,
    oncreated,
    children,
    ...restProps
}: Props = $props();

  let instance = untrack(
    () => {
      const mesh =
        instanceProp ??
        new PIXI3D.Mesh3D({
          geometry: geometry!,
          material: material!,
          castShadow,
          receiveShadow,
        });
      if (position !== undefined && mesh.position) parseVector3(position, mesh.position);
      if (rotation !== undefined && mesh.rotation) parseVector3(rotation, mesh.rotation);
      if (angle !== undefined && mesh.angle) parseVector3(angle, mesh.angle);
      if (scale !== undefined && mesh.scale) parseVector3(scale, mesh.scale);
      return mesh;
    }
  );
  if (instanceProp === undefined) instanceProp = instance;
  export { instance };

  const parentCtx = getContainer3D?.();
  const rootCtx = getRoot3D?.();
  const parent = parentCtx?.container ?? rootCtx?.container;

  if (parent && parent.children.indexOf(instance) === -1) {
    parent.addChild(instance);
  }

  setContext<Container3DContext>('pixi/3d/container', { container: instance });

  const cb = untrack(() => oncreated);
  if (cb) cb({ instance });

  const { applyProp } = createApplyProps<PIXI3D.Mesh3D, Props>(instance);

  $effect(() => applyProp('geometry', geometry));
  $effect(() => applyProp('material', material));
  $effect(() => applyProp('position', position));
  $effect(() => applyProp('rotation', rotation));
  $effect(() => applyProp('angle', angle));
  $effect(() => applyProp('scale', scale));
  $effect(() => applyProp('castShadow', castShadow));
  $effect(() => applyProp('receiveShadow', receiveShadow));
  $effect(() => applyProp('eventMode', eventMode));
  $effect(() => applyProp('interactive', interactive));
  $effect(() => applyProp('visible', visible));
  $effect(() => applyProp('name', name));

  const eventListeners = untrack(() =>
    Object.keys(restProps)
      .filter((key) => key.startsWith('on'))
      .map((key) => ({
        eventName: key.slice(2).toLowerCase(),
        listener: restProps[key],
      }))
  );

  eventListeners.forEach(({ eventName, listener }) => {
    instance.on(eventName, listener);
  });

  let _instance = instance;
  let _parent = parent;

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
