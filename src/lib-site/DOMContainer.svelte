<script>
	import { getStage } from 'svelte-pixijs';
	import 'pixi.js/dom';
	import * as PIXI from 'pixi.js';
	import { onMount } from 'svelte';

	const { stage } = getStage();

	let {
		parent = stage,
		instance = $bindable(),
		element,
		children,
		accessible,
		accessibleChildren,
		accessibleHint,
		accessiblePointerEvents,
		accessibleTitle,
		accessibleType,
		alpha,
		anchor = { x: 0, y: 0 },
		angle,
		cacheAsBitmap,
		cacheAsBitmapResolution,
		cacheAsBitmapMultisample,
		cursor,
		cullable,
		cullArea,
		eventMode,
		filterArea,
		hitArea,
		filters,
		height,
		isMask,
		isSprite,
		interactive,
		interactiveChildren,
		mask,
		label,
		pivot,
		position,
		renderable,
		rotation,
		scale,
		skew,
		sortableChildren,
		transform,
		tint,
		visible,
		x = 0,
		y = 0,
		width,
		zIndex,
		oncreated,
		...restProps
	} = $props();

	let _element = $state();

	let domContainer = $state();
instance = instance ?? new PIXI.DOMContainer({ anchor });

	onMount(() => {
		// Create a DOM container
		
		instance.element = _element

		if (parent) {
			parent?.addChild(instance);
		} else {
			// add domContainer to stage
			stage.addChild(instance);
		}

		// Position and transform like any other DisplayObject
		//domContainer.x = 400;
		//domContainer.y = 340;
		//domContainer.rotation = 0.5;
		//domContainer.anchor.set(0.5, 0.5);

		return () => {
			if (parent) {
				parent?.removeChild(instance);
			} else {
				// add domContainer to stage
				stage.removeChild(instance);
			}
		};
	});

	const applyProp = (prop, val) => {
		if (Object.hasOwn(instance, prop)) {
			instance[prop] = val;
		} else if (prop == 'x' || prop == 'y') {
			instance.position[prop] = val;
		}
	};
	$effect(() => applyProp('accessible', accessible));
	$effect(() => applyProp('accessibleChildren', accessibleChildren));
	$effect(() => applyProp('accessibleHint', accessibleHint));
	$effect(() => applyProp('accessiblePointerEvents', accessiblePointerEvents));
	$effect(() => applyProp('accessibleTitle', accessibleTitle));
	$effect(() => applyProp('accessibleType', accessibleType));
	$effect(() => applyProp('alpha', alpha));
	$effect(() => applyProp('anchor', anchor));
	$effect(() => applyProp('angle', angle));
	$effect(() => applyProp('cacheAsBitmap', cacheAsBitmap));
	$effect(() => applyProp('cacheAsBitmapResolution', cacheAsBitmapResolution));
	$effect(() => applyProp('cacheAsBitmapMultisample', cacheAsBitmapMultisample));
	$effect(() => applyProp('cursor', cursor));
	$effect(() => applyProp('cullable', cullable));
	$effect(() => applyProp('cullArea', cullArea));
	$effect(() => applyProp('eventMode', eventMode));
	$effect(() => applyProp('filterArea', filterArea));
	$effect(() => applyProp('hitArea', hitArea));
	$effect(() => applyProp('filters', filters));
	$effect(() => applyProp('height', height));
	$effect(() => applyProp('isMask', isMask));
	$effect(() => applyProp('isSprite', isSprite));
	$effect(() => applyProp('interactive', interactive));
	$effect(() => applyProp('interactiveChildren', interactiveChildren));
	$effect(() => applyProp('mask', mask));
	$effect(() => applyProp('label', label));
	$effect(() => applyProp('pivot', pivot));
	$effect(() => applyProp('position', position));
	$effect(() => applyProp('renderable', renderable));
	$effect(() => applyProp('rotation', rotation));
	$effect(() => applyProp('scale', scale));
	$effect(() => applyProp('skew', skew));
	$effect(() => applyProp('sortableChildren', sortableChildren));
	$effect(() => applyProp('transform', transform));
	$effect(() => applyProp('tint', tint));
	$effect(() => applyProp('visible', visible));
	$effect(() => applyProp('x', x));
	$effect(() => applyProp('y', y));
	$effect(() => applyProp('width', width));
	$effect(() => applyProp('zIndex', zIndex));
</script>

<div bind:this={_element} class={restProps?.rootClass ? restProps.rootClass : ''}>
	{@render element?.()}
</div>
<!-- 
<div bind:this={_element} style="outline: 2px solid pink;">
	<h2 style="color:gold;">A head title</h2>
	<p style="color:crimson;">some text in a paragraph</p>
</div> -->
