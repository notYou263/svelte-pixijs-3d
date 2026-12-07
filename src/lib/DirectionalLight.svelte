<script lang="ts">
  import * as PIXI3D from '@pixi/3d';
  import { getRoot3D, getContainer3D } from './context.js';
  import { onMount, untrack, type Snippet } from 'svelte';
  import { createApplyProps } from './util/props.js';
  import { parseVector3, type Vector3Like } from './util/data-types.js';

  interface Props {
    instance?: PIXI3D.DirectionalLight;
    color?: number | string;
    intensity?: number;
    castShadow?: boolean;
    position?: Vector3Like;
    rotation?: Vector3Like;
    scale?: Vector3Like;
    visible?: boolean;
    name?: string;
    oncreated?: (detail: { instance: PIXI3D.DirectionalLight }) => void;
    children?: Snippet;
    [key: string]: any;
  }

  let {
    instance: instanceProp = $bindable(),
    color,
    intensity,
    castShadow,
    position,
    rotation,
    scale,
    visible,
    name,
    oncreated,
    children,
    ...restProps
}: Props = $props();

  let instance = untrack(
    () => {
      const light =
        instanceProp ??
        new PIXI3D.DirectionalLight({
          color,
          intensity,
          castShadow,
        });
      if (position !== undefined && light.position) parseVector3(position, light.position);
      if (rotation !== undefined && light.rotation) parseVector3(rotation, light.rotation);
      if (scale !== undefined && light.scale) parseVector3(scale, light.scale);
      return light;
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

  const cb = untrack(() => oncreated);
  if (cb) cb({ instance });

  const { applyProp } = createApplyProps<PIXI3D.DirectionalLight, Props>(instance);

  $effect(() => applyProp('color', color));
  $effect(() => applyProp('intensity', intensity));
  $effect(() => applyProp('castShadow', castShadow));
  $effect(() => applyProp('position', position));
  $effect(() => applyProp('rotation', rotation));
  $effect(() => applyProp('scale', scale));
  $effect(() => applyProp('visible', visible));
  $effect(() => applyProp('name', name));

  let _instance = instance;
  let _parent = parent;

  onMount(() => {
    return () => {
      _parent?.removeChild(_instance);
      _instance.destroy();
    };
  });
</script>

{#if children}
  {@render children()}
{/if}
