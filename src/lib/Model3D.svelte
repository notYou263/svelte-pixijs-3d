<script lang="ts">
  import * as PIXI3D from '@pixi/3d';
  import type { Scene3DSource } from '@pixi/3d';
  import { getRoot3D, getContainer3D } from './context.js';
  import { onMount, untrack, type Snippet } from 'svelte';
  import { createApplyProps } from './util/props.js';
  import type { Vector3Like } from './util/data-types.js';

  interface Props {
    instance?: PIXI3D.Model3D;
    source?: Scene3DSource;
    position?: Vector3Like;
    rotation?: Vector3Like;
    angle?: Vector3Like;
    scale?: Vector3Like;
    castShadow?: boolean;
    receiveShadow?: boolean;
    visible?: boolean;
    name?: string;
    oncreated?: (detail: { instance: PIXI3D.Model3D }) => void;
    children?: Snippet;
    [key: string]: any;
  }

  let {
    instance: instanceProp = $bindable(),
    source,
    position,
    rotation,
    angle,
    scale,
    castShadow,
    receiveShadow,
    visible,
    name,
    oncreated,
    children,
    ...restProps
}: Props = $props();

  let instance = untrack(
    () =>
      instanceProp ??
      new PIXI3D.Model3D({
        source: source!,
        angle,
        rotation,
        position,
      })
  );
  if (instanceProp === undefined) instanceProp = instance;
  export { instance };

  const parentCtx = getContainer3D?.();
  const rootCtx = getRoot3D?.();
  const parent = parentCtx?.container ?? rootCtx?.container;

  if (parent && parent.children.indexOf(instance) === -1) {
    parent.addChild(instance);
  }

  const cb = untrack(() => oncreated);
  if (cb) cb({ instance });

  const { applyProp } = createApplyProps<PIXI3D.Model3D, Props>(instance);

  $effect(() => applyProp('source', source));
  $effect(() => applyProp('position', position));
  $effect(() => applyProp('rotation', rotation));
  $effect(() => applyProp('angle', angle));
  $effect(() => applyProp('scale', scale));
  $effect(() => applyProp('castShadow', castShadow));
  $effect(() => applyProp('receiveShadow', receiveShadow));
  $effect(() => applyProp('visible', visible));
  $effect(() => applyProp('name', name));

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
