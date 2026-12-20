<script lang="ts">
  import * as PIXI3D from '@pixi/3d';
  import { getRoot3D } from './context.js';
  import { setContext, onMount, untrack, type Snippet } from 'svelte';
  import { createApplyProps } from './util/props.js';
  import { parseVector3, type Vector3Like } from './util/data-types.js';
  import { getContainer3D, type Container3DContext } from './context.js';

  interface Props {
    instance?: PIXI3D.Container3D;
    position?: Vector3Like;
    rotation?: Vector3Like;
    angle?: Vector3Like;
    scale?: Vector3Like;
    visible?: boolean;
    name?: string;
    oncreated?: (detail: { instance: PIXI3D.Container3D }) => void;
    children?: Snippet;
    [key: string]: any;
  }

  let {
    instance: instanceProp = $bindable(),
    position,
    rotation,
    angle,
    scale,
    visible,
    name,
    oncreated,
    children,
    ...restProps
}: Props = $props();

  let instance = untrack(() => {
    const c = instanceProp ?? new PIXI3D.Container3D();
    if (position !== undefined && c.position) parseVector3(position, c.position);
    if (rotation !== undefined && c.rotation) parseVector3(rotation, c.rotation);
    if (angle !== undefined && c.angle) parseVector3(angle, c.angle);
    if (scale !== undefined && c.scale) parseVector3(scale, c.scale);
    return c;
  });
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

  const { applyProp } = createApplyProps<PIXI3D.Container3D, Props>(instance);

  $effect(() => applyProp('position', position));
  $effect(() => applyProp('rotation', rotation));
  $effect(() => applyProp('angle', angle));
  $effect(() => applyProp('scale', scale));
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
