<script lang="ts">
	import { BROWSER } from 'esm-env';
	import { Application, Ticker } from 'svelte-pixijs';
	import { View, Container3D, Mesh3D, DirectionalLight, AmbientLight, OrbitCamera } from '#lib';
	import { AngleHelper, AxesHelper } from '#lib/helper/index.js';
	import * as PIXI3D from '@pixi/3d';

	let cubeInstance: PIXI3D.Mesh3D | undefined = $state.raw(undefined);
</script>

<div class="h-screen w-screen overflow-hidden bg-slate-900 text-white">
	{#if BROWSER}
		<Application resizeTo={window} backgroundColor={0x1e293b} antialias={true} preference="webgpu">
			<View
				autoResize={true}
				toneMapping="aces"
				shadowQuality="high"
				shadowFilter="pcf-high"
				environment={{ skyColor: 0x9db8e0, groundColor: 0x3a3028, intensity: 0.8 }}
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
					material={new PIXI3D.Material3D({ baseColor: 0x555555, roughness: 0.9 })}
					rotation={[-Math.PI / 2, 0, 0]}
					receiveShadow={true}
				/>

				<!-- Group container for 3D objects -->
				<Container3D position={[0, 0, 0]}>
					<Mesh3D
						bind:instance={cubeInstance}
						geometry={new PIXI3D.CubeGeometry({ width: 2, height: 2, depth: 2 })}
						material={new PIXI3D.Material3D({ baseColor: 0x3b82f6, roughness: 0.3, metallic: 0.2 })}
						position={[-3, 1, 0]}
						scale={[1, 0.9, 1]}
						castShadow={true}
					>
						<AxesHelper parent={cubeInstance} length={2.4} thickness={0.1} xray={true} />
						<AngleHelper
							position={[0, 0, 0]}
							axis={{ x: 0, y: 1, z: 0 }}
							from={{ x: 1, y: 0, z: 0 }}
							radius={1.5}
							thickness={0.05}
							radians={Math.PI / 3}
							xray={true}
						/>
					</Mesh3D>

					<Mesh3D
						geometry={new PIXI3D.SphereGeometry({ radius: 1.2 })}
						material={new PIXI3D.Material3D({
							baseColor: 0xef4444,
							roughness: 0.1,
							metallic: 0.6,
							emissive: { color: 0x66ccff, strength: 0.05 }
						})}
						position={[3, 1.2, 0]}
						castShadow={true}
					/>
				</Container3D>

				<OrbitCamera enableDamping={true} />

				<Ticker
					ontick={() => {
						if (!cubeInstance) return;
						cubeInstance.rotation.y += 0.01;
						cubeInstance.rotation.z += 0.003;
						cubeInstance.scale.x = 1 + Math.sin(cubeInstance.rotation.y * 0.5) * 0.1;
					}}
				/>
			</View>
		</Application>
	{/if}
	<div class="pointer-events-none absolute top-4 left-4 z-10 p-4">
		<h1 class="text-2xl font-bold">svelte-pixijs-3d</h1>
		<p class="text-sm text-slate-300">View, Container3D, and Mesh3D Demo</p>
	</div>
</div>
