<script lang="ts">
  import * as PIXI3D from '@pixi/3d';
  import { getRoot3D, getContainer3D } from './context.js';
  import { onMount, untrack, type Snippet } from 'svelte';
  import { createApplyProps } from './util/props.js';

  interface Props {
    instance?: PIXI3D.AmbientLight;
    color?: number | string;
    intensity?: number;
    visible?: boolean;
    name?: string;
    oncreated?: (detail: { instance: PIXI3D.AmbientLight }) => void;
    children?: Snippet;
    [key: string]: any;
  }

  let {
    instance: instanceProp = $bindable(),
    color,
    intensity,
    visible,
    name,
    oncreated,
    children,
    ...restProps
}: Props = $props();

  let instance = untrack(
    () =>
      instanceProp ??
      new PIXI3D.AmbientLight({
        color,
        intensity,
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

  const { applyProp } = createApplyProps<PIXI3D.AmbientLight, Props>(instance);

  $effect(() => applyProp('color', color));
  $effect(() => applyProp('intensity', intensity));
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
