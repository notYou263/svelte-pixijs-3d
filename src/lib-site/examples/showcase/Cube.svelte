<script lang="ts">
	import * as PIXI3D from '@pixi/3d';
	import { AngleHelper, AxesHelper } from '#lib/helper/index.js';
    import { track, onTick } from 'svelte-pixijs';
	import { Mesh3D } from '#lib';
    
	let cubeInstance: PIXI3D.Mesh3D | undefined = $state.raw(undefined);

	let cubeRotation = track(() => cubeInstance?.rotation.y, 0);

	onTick(() => {
		if (cubeInstance) {
			//cubeInstance.rotation.y += 0.01;
		}
	});
</script>

<Mesh3D
	bind:instance={cubeInstance}
	geometry={new PIXI3D.CubeGeometry({ width: 2, height: 2, depth: 2 })}
	material={new PIXI3D.Material3D({ baseColor: 0x3b82f6, roughness: 0.3, metallic: 0.2 })}
	position={[-3, 3, 0]}
	rotation={[0, Math.PI / 1, 0]}
	scale={[1, 1, 1]}
	castShadow={true}
>
	<AxesHelper parent={cubeInstance} length={2.4} thickness={0.1} xray={true} />
	<AngleHelper
		position={[0, 0, 0]}
		axis={{ x: 0, y: 1, z: 0 }}
		from={{ x: 1, y: 0, z: 0 }}
		radius={1.6}
		thickness={0.1}
		radians={$cubeRotation}
		xray={true}
	/>
</Mesh3D>
