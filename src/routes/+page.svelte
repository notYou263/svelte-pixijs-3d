<script lang="ts">
	import { BROWSER } from 'esm-env';
	import { Application, AssetsLoader, Ticker, getApp } from 'svelte-pixijs';
	import { View, Container3D, Mesh3D, DirectionalLight, AmbientLight, OrbitCamera } from '#lib';
	import { AngleHelper, AxesHelper } from '#lib/helper/index.js';
	//import  Panel  from '#lib-site/examples/showcase/Panel.svelte';
	import 'pixi.js/ktx2';
	import * as PIXI3D from '@pixi/3d';
	import * as PIXI from 'pixi.js';

	
	import Cube from '../lib-site/examples/showcase/Cube.svelte';
	import Model3D from '#lib/Model3D.svelte';
	import { onMount } from 'svelte';

	const assets = [
		{
			alias: 'pixi-logo',
			src: '/assets/pixijs-logo.glb'
		},
		{
			alias: 'futuristic-aircraft',
			src: '/assets/aircraft.glb',
			//parser: 'glb'
		}
	];

	let view: PIXI.Application | undefined = $state.raw(undefined);

	$effect(() => {
		if(window) window.PIXI = $state.snapshot(view);
	});

</script>

<div class="h-screen w-screen overflow-hidden bg-slate-900 text-white">
	{#if BROWSER}
	
			<Application
			
				resizeTo={window}
				backgroundColor={0x1e293b}
				antialias={true}
				preference="webgpu"
			>
				<AssetsLoader {assets} bundleName="">
					<View
						bind:instance={view}
						autoResize={true}
						toneMapping="aces"
						shadowQuality="ultra"
						shadowFilter="pcf-high"
						environment={{ skyColor: 0x9db8e0, groundColor: 0x3a3028, intensity: 0.6 }}
						cameraPosition={[0, 12, 20]}
						cameraLookAt={[0, 0.5, 0]}
					>
						<AmbientLight color={0xffffff} intensity={0.6} />
						<DirectionalLight
							color={0xdff2dc}
							intensity={4}
							castShadow={true}
							rotation={[-Math.PI / 4, Math.PI / 6, 0]}
						/>

						<!-- Ground plane -->
						<Mesh3D
							geometry={new PIXI3D.PlaneGeometry({ width: 25, height: 25 })}
							material={new PIXI3D.Material3D({ baseColor: 0x727272, roughness: 0.9 })}
							rotation={[-Math.PI / 2, 0, 0]}
							receiveShadow={true}
						/>

						<!-- Group container for 3D objects -->
						<Container3D position={[0, 0, 0]}>
							<Cube></Cube>

							<Mesh3D
								geometry={new PIXI3D.SphereGeometry({ radius: 1.2 })}
								material={new PIXI3D.Material3D({
									baseColor: 0xef4444,
									roughness: 0.1,
									metallic: 0.6,
									emissive: { color: 0x66ccff, strength: 0.05 }
								})}
								position={[5, 1.2, 0]}
								castShadow={true}
							/>
						</Container3D>

						<Model3D
							source={PIXI.Assets.get('pixi-logo')}
							position={[2, 2, -4]}
							scale={[1, 1, 1]}
							angle={[-25, 0, 0]}
						></Model3D>
					<Model3D
						source={PIXI.Assets.get('futuristic-aircraft')}
						position={[0, 0, 9]}
						scale={[1, 1, 1]}
						angle={[0, 40, 0]}></Model3D>

						<OrbitCamera enableDamping={true} />

						<!-- <Panel></Panel> -->
						<Ticker
							ontick={() => {
								//if (!cubeInstance) return;
								//cubeInstance.rotation.y += 0.01;
								//cubeInstance.rotation.z += 0.003;
								//cubeInstance.scale.x = 1 + Math.sin(cubeInstance.rotation.y * 0.5) * 0.1;
							}}
						/>
					</View>
				</AssetsLoader>
			</Application>
		
	{/if}
	<div class="pointer-events-none absolute top-4 right-4 z-10 p-4">
		<h1 class="text-2xl font-bold">svelte-pixijs-3d</h1>
		<p class="text-sm text-slate-300">View, Container3D, Mesh3D, and Model3D Demo</p>
	</div>
</div>
