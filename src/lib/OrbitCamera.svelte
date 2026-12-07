<script lang="ts">
  import { OrbitCamera } from '@pixi/3d/extras';
  import { getView3D } from './context.js';
  import { parseVector3, type Vector3Like } from './util/data-types.js';
  import { onMount, untrack } from 'svelte';

  interface Props {
    instance?: OrbitCamera;
    view?: any;
    target?: Vector3Like;
    enableDamping?: boolean;
    autoUpdate?: boolean;
    minDistance?: number;
    maxDistance?: number;
    oncreated?: (detail: { instance: OrbitCamera }) => void;
  }

  let {
    instance: instanceProp = $bindable(),
    view: viewProp,
    target,
    enableDamping = true,
    autoUpdate = true,
    minDistance,
    maxDistance,
    oncreated,
}: Props = $props();

  const viewCtx = getView3D?.();
  const view = viewProp ?? viewCtx?.view;

  let instance = untrack(
    () => {
      const orbitTarget = target !== undefined ? parseVector3(target) : { x: 0, y: 0.5, z: 0 };
      return (
        instanceProp ??
        new OrbitCamera({
          view,
          target: orbitTarget,
          enableDamping,
          autoUpdate,
        })
      );
    }
  );
  if (instanceProp === undefined) instanceProp = instance;
  export { instance };

  if (minDistance !== undefined) instance.minDistance = minDistance;
  if (maxDistance !== undefined) instance.maxDistance = maxDistance;

  const cb = untrack(() => oncreated);
  if (cb) cb({ instance });

  onMount(() => {
    return () => {
      instance.destroy();
    };
  });
</script>
