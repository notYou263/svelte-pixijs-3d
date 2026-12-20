<script>
    import DOMContainer from '#lib-site/DOMContainer.svelte';

    let bgColor = $state('#1e293b');
</script>

<!-- Sidebar -->
{#snippet panel()}
	<div
		class=" h-fit max-h-full  bg-neutral-400/60 p-2 text-neutral-100 opacity-40 hover:opacity-100"
	>
		<h5>Panel</h5>

		<div class="grid columns-2 grid-flow-col content-stretch justify-items-center gap-2 p-2">
			<button
				class="w-full bg-slate-600 px-2 py-1 outline-1 hover:outline hover:outline-gray-400"
				onclick={() => {
					console.log('prev scene');
				}}
			>
				prev
			</button>
			<button
				class="w-full bg-slate-600 px-2 py-1 outline-1 hover:outline hover:outline-gray-400"
				onclick={() => {
					console.log('next scene');
				}}
			>
				next
			</button>
		</div>

		<div class="grid columns-2 grid-flow-col content-stretch justify-items-center gap-2 p-2">
			<div>background</div>
			<div>
				<input type="color" bind:value={bgColor}  />
			</div>
		</div>
	</div>
{/snippet}

<DOMContainer
    accessible={true}
    accessibleChildren={true}
    accessibleHint="This is a panel for controlling the 3D scene"
    accessiblePointerEvents="auto"
    accessibleTitle="Panel"
    accessibleType="group"
    rootClass="absolute top-8 left-2 w-48 z-50"
    element={panel}
   ></DOMContainer>