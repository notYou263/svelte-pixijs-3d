# svelte-pixijs-3d

Svelte 5 components for building 3D scenes with [PixiJS 3D](https://github.com/pixijs/3d).

> **Early development:** Components and helper APIs are being added incrementally and may change.

## Features

- Svelte components for `View3D`, `Container3D`, meshes, models, lights, and orbit controls
- Context-based nesting: child components attach to their surrounding 3D scene
- `AxesHelper` and `AngleHelper` for visualizing coordinate axes and angles
- TypeScript props and access to underlying instances when needed

## Requirements and installation

This library requires Svelte 5 and [`svelte-pixijs`](https://www.npmjs.com/package/svelte-pixijs), which provides the PixiJS application and canvas components.

```sh
npm install svelte-pixijs-3d svelte-pixijs
```

The package depends on `pixi.js` and `@pixi/3d`. If your application imports PixiJS 3D classes directly, add `@pixi/3d` as a direct dependency too.

## Quick start

This example is for SvelteKit. The `browser` guard prevents the PixiJS scene from being created during server-side rendering.

```svelte
<script lang="ts">
	import { browser } from '$app/environment';
	import { Application } from 'svelte-pixijs';
	import {
		AmbientLight,
		Container3D,
		DirectionalLight,
		Mesh3D,
		OrbitCamera,
		View
	} from 'svelte-pixijs-3d';
	import { AngleHelper, AxesHelper } from 'svelte-pixijs-3d/helper';
	import * as PIXI3D from '@pixi/3d';
</script>

{#if browser}
	<Application resizeTo={window} antialias={true} preference="webgl">
		<View
			autoResize={true}
			environment={{ skyColor: 0x9db8e0, groundColor: 0x3a3028, intensity: 0.8 }}
			toneMapping="aces"
			shadowQuality="high"
			cameraPosition={[0, 5, 10]}
			cameraLookAt={[0, 0.5, 0]}
		>
			<AmbientLight intensity={0.6} />
			<DirectionalLight intensity={3} castShadow={true} rotation={[-Math.PI / 4, Math.PI / 6, 0]} />

			<Mesh3D
				geometry={new PIXI3D.PlaneGeometry({ width: 20, height: 20 })}
				material={new PIXI3D.Material3D({ baseColor: 0x666666, roughness: 0.9 })}
				rotation={[-Math.PI / 2, 0, 0]}
				receiveShadow={true}
			/>

			<Container3D>
				<Mesh3D
					geometry={new PIXI3D.CubeGeometry({ width: 2, height: 2, depth: 2 })}
					material={new PIXI3D.Material3D({ baseColor: 0x3b82f6, roughness: 0.4 })}
					position={[0, 1, 0]}
					castShadow={true}
				>
					<AxesHelper length={2.4} xray={true} />
					<AngleHelper
						axis={{ x: 0, y: 1, z: 0 }}
						from={{ x: 1, y: 0, z: 0 }}
						radians={Math.PI / 3}
						radius={1.5}
						xray={true}
					/>
				</Mesh3D>
			</Container3D>

			<OrbitCamera enableDamping={true} />
		</View>
	</Application>
{/if}
```

For a client-only Svelte app, omit the SvelteKit `browser` import and guard. Keep PixiJS scene creation on the client if your app uses server-side rendering.

## Components

Import scene components from `svelte-pixijs-3d`:

| Component                                                     | Purpose                                                |
| ------------------------------------------------------------- | ------------------------------------------------------ |
| `View`                                                        | Creates a 3D view, camera, environment, and scene root |
| `Container3D`                                                 | Groups 3D children and applies transforms              |
| `Mesh3D`                                                      | Displays a geometry with a material                    |
| `Model3D`                                                     | Displays a loaded `Scene3DSource`                      |
| `DirectionalLight`, `PointLight`, `SpotLight`, `AmbientLight` | Adds lights to the scene                               |
| `OrbitCamera`                                                 | Adds orbit controls for the surrounding `View`         |

Nested components infer their parent from the surrounding `View`, `Container3D`, or `Mesh3D`. Use `position`, `rotation`, and `scale` props to set transforms; rotations are in radians.

## Helpers

Import helpers from the `svelte-pixijs-3d/helper` entry point:

```ts
import { AngleHelper, AxesHelper } from 'svelte-pixijs-3d/helper';
```

- **`AxesHelper`** draws the local X, Y, and Z axes. Props include `length`, `thickness`, and `xray`.
- **`AngleHelper`** draws one angle around an `axis`, starting in the direction of `from`. Props include `radians`, `radius`, `thickness`, `wedge`, `head`, `color`, `opacity`, and `xray`. Provide `axis` and `from` together; `from` must not be parallel to `axis`.

`AngleHelper` defaults to `radians={0}`, which draws no visible arc. Set a non-zero angle for a static helper. Add one `AngleHelper` per angle you want to show.

`bind:instance` is optional. Use it when application code needs to access or update a helper imperatively; otherwise, set its props directly.

## Development

```sh
npm install
npm run dev -- --open
```

Available scripts:

| Command           | Description                                  |
| ----------------- | -------------------------------------------- |
| `npm run dev`     | Starts the showcase app                      |
| `npm run check`   | Runs Svelte and TypeScript diagnostics       |
| `npm run lint`    | Checks formatting and runs ESLint            |
| `npm run format`  | Formats the project                          |
| `npm run build`   | Builds the showcase and packages the library |
| `npm run preview` | Previews the production showcase             |
| `npm pack`        | Creates an npm package archive               |

The package entry points are `svelte-pixijs-3d` and `svelte-pixijs-3d/helper`.
