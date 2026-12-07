<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import type { Container3D } from '@pixi/3d';
  import { getContainer3D, getRoot3D } from '../context.js';
  import { AxesHelper3D } from './AxesHelper3D.js';
  import type { AxesHelperProps } from './types.js';

  let {
    instance: instanceProp = $bindable(),
    parent: parentProp,
    length = 1,
    thickness = 0.04,
    xray = false,
  }: AxesHelperProps = $props();

  const parent: Container3D | undefined = untrack(
    () => parentProp ?? getContainer3D()?.container ?? getRoot3D()?.container ?? instanceProp?.parent
  );

  if (!parent) {
    throw new Error('AxesHelper must be used inside a 3D context or receive a parent prop.');
  }

  let instance = untrack(() => instanceProp ?? new AxesHelper3D({ parent, length, thickness, xray }));
  if (instanceProp === undefined) instanceProp = instance;
  if (instance.parent !== parent) parent.addChild(instance);
  export { instance };

  onMount(() => {
    return () => instance.destroy();
  });
</script>