<script lang="ts">
	import { onMount, untrack } from 'svelte';
	import type { Container3D } from '@pixi/3d';
	import { getContainer3D, getRoot3D } from '../context.js';
	import { parseVector3 } from '../util/data-types.js';
	import { AngleHelper3D } from './AngleHelper3D.js';
	import type { AngleHelperProps } from './types.js';

	let {
		instance: instanceProp = $bindable(),
		parent: parentProp,
		radius,
		thickness,
		radians,
		wedge,
		head,
		color,
		opacity,
		xray,
		axis,
		from,
		position,
		rotation,
		scale,
		visible,
		label
	}: AngleHelperProps = $props();

	const inferredParent: Container3D | undefined = untrack(
		() => getContainer3D()?.container ?? getRoot3D()?.container ?? instanceProp?.parent
	);
	const parent: Container3D | undefined = untrack(() => parentProp ?? inferredParent);

	if (!parent) {
		throw new Error('AngleHelper must be used inside a 3D context or receive a parent prop.');
	}

	const requiredParent = parent;

	function createInstance(): AngleHelper3D {
		return new AngleHelper3D({
			parent: requiredParent,
			radius,
			thickness,
			radians,
			wedge,
			head,
			color,
			opacity,
			xray,
			axis,
			from,
			rotation,
			scale,
			visible,
			label
		});
	}

	let instance = untrack(() =>
		instanceProp && !instanceProp.destroyed ? instanceProp : createInstance()
	);

	if (instanceProp !== instance) instanceProp = instance;
	if (instance.parent !== parent) parent.addChild(instance);
	untrack(() => {
		if (position !== undefined) parseVector3(position, instance.position);
	});
	export { instance };

	$effect(() => {
		if (instanceProp === undefined && instance.destroyed) {
			instance = createInstance();
			if (position !== undefined) parseVector3(position, instance.position);
			instanceProp = instance;
		}
	});

	$effect(() => {
		const nextParent = parentProp ?? inferredParent;
		if (nextParent && !instance.destroyed && instance.parent !== nextParent) {
			nextParent.addChild(instance);
		}
	});

	$effect(() => {
		if (radius !== undefined) instance.radius = radius;
	});
	$effect(() => {
		if (thickness !== undefined) instance.thickness = thickness;
	});
	$effect(() => {
		if (radians !== undefined) instance.radians = radians;
	});
	$effect(() => {
		if (color !== undefined) instance.color = color;
	});
	$effect(() => {
		if (opacity !== undefined) instance.opacity = opacity;
	});
	$effect(() => {
		if (axis !== undefined && from !== undefined) instance.setAxis(axis, from);
	});

	$effect(() => {
		if (position !== undefined) parseVector3(position, instance.position);
	});
	$effect(() => {
		if (rotation !== undefined) parseVector3(rotation, instance.rotation);
	});
	$effect(() => {
		if (scale !== undefined) parseVector3(scale, instance.scale);
	});
	$effect(() => {
		if (visible !== undefined) instance.visible = visible;
	});
	$effect(() => {
		if (label !== undefined) instance.label = label;
	});

	onMount(() => {
		return () => {
			instance.destroy();
			if (instanceProp === instance) instanceProp = undefined;
		};
	});
</script>
