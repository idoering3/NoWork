<script lang='ts'>
	import { DateFilter } from "$lib/misc/dateFilter";
  import { saveSorter, sorter } from "$lib/tasks/sortStore.svelte";
  import { sortingDefaultAscending, sortingLabels, SortingMethod, type TaskSort } from "$lib/types/sort";
	import { quartInOut, quartOut } from "svelte/easing";
	import { fly } from "svelte/transition";

    async function changeSortingMethod(method: SortingMethod) {
        if (sorter.method !== method) {
            sorter.method = method;
            sorter.ascending = sortingDefaultAscending[method];
            await saveSorter();
        }
    }
</script>

<div class="container">
    <div class="context-menu" transition:fly={{ duration: 300, y:-15, easing: quartOut }}>
        <h5 style="color: var(--faded-text)">Sorting</h5>
		<div class="button-holder" style="flex-direction: row;">
            <button 
                class="due-button"
                class:selected={sorter.ascending}
                style="border-radius: 0px 0px 0 0; border-right: 1px solid var(--border-color);"
                onclick={() => sorter.ascending = true}
            >
                Ascending
            </button>
            <button 
                class="due-button"
                class:selected={!sorter.ascending}
                style="border-radius: 0px 0px 0 0; border-left: 1px solid var(--border-color);"
                onclick={() => sorter.ascending = false}
            >
                Descending
            </button>
        </div>
        <div class="button-holder">
            <!-- iterate over each sortinglabel object, we pull the method and the label -->
            {#each Object.values(SortingMethod) as method (method)}
                <button 
                    class="due-button"
                    class:selected={method === sorter.method}
                    style="border-radius: 0px 0px 0 0; border-bottom: 1px solid var(--border-color);"
                    onclick={() => changeSortingMethod(method)}
                >
                    {sortingLabels[method]}
                </button>
            {/each}
		</div>
    </div>
</div>


<style>
	.due-button {
		background-color: transparent;
		border: none;
		border-color: var(--border-color);
		color: var(--primary-dark);
		height: 3rem;
		transition: 150ms ease-in-out;
	}

	.button-holder {
		border: 1px solid var(--border-color);
		display: flex;
		flex-direction: column;
		border-radius: 15px;
		overflow: hidden;
	}

	.due-button.selected {
		background-color: var(--hover-color);
	}

	.due-button:hover {
		color: var(--highlight-color);
		cursor: pointer;
	}

    .container {
		display: flex;
		align-items: flex-start;
		justify-content: end;
		position: relative;
    }

	.context-menu {
		padding: 1rem 1.5rem;
		align-items: center;
		overflow: hidden;
		position: absolute;
		border-radius: 15px;
		background-color: var(--primary-light);
		border: 1px solid var(--border-color);
		box-shadow: 0px 0px 5px -2px #b8b8b8;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		min-width: 8rem;
		min-height: 12rem;
		top: 0.5rem;
		gap: 1rem;
        z-index: 50;
	}
</style>