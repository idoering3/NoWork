<script lang='ts'>
    import { ArrowDownAZ, CircleSmall, ListFilter, X } from "@lucide/svelte";
    import BadgeButton from "./BadgeButton.svelte";
    import type { TaskFilter } from "./types/filter";
    import type { Tag, TaskPriority } from "./tasks/task";
    import { flavorMap } from "./stores.svelte";
    import { fly } from "svelte/transition";
    import { quartIn, quartOut } from "svelte/easing";
    import FilterSelector from "./dropdowns/FilterSelector.svelte";
    import { onMount } from "svelte";
    import { DateFilter } from "./misc/dateFilter";
    import Pill from "./misc/Pill.svelte";
    import SorterSelector from "./dropdowns/SorterSelector.svelte";
    import { SortingMethod } from "./types/sort";
    import type {TaskSort} from "./types/sort";
  import { sorter } from "./tasks/sortStore.svelte";

    interface Props {
        filter: TaskFilter;
        tags: Tag[];
        saveFilter: (filter: TaskFilter
        ) => void;
    }

    let { saveFilter = $bindable(), tags = $bindable(), filter = $bindable()}: Props = $props();

    async function toggleFilterTag(tag: Tag) {
        if (filter.tags.some(selected => selected.id === tag.id)) {
            filter.tags = filter.tags.filter(t => t.id !== tag.id);
        } else {
            filter.tags = [...filter.tags, tag];
        }

        await saveFilter(filter);
    }

    async function toggleFilterPriority(priority: TaskPriority) {
        if (filter.priorities.includes(priority)) {
            filter.priorities = filter.priorities.filter(p => p !== priority);
        } else {
            filter.priorities = [...filter.priorities, priority];
        }

        await saveFilter(filter);
    }

    async function filterByDate(dateFilter: DateFilter) {
        filter.date = dateFilter;

        await saveFilter(filter);
    }

    async function clearFilterTags() {
        filter.tags = [];
        filter.priorities = [];
        filter.date = DateFilter.None;

        await saveFilter(filter);
    }

    // sorting and filtering dropdown enabling
    let sorterSelectorEnabled = $state(false);
    let filterSelectorEnabled = $state(false);
    let dateFilter = $state<DateFilter>(null);

    // clicking outside the dropdown must disable it

    onMount(() => {
		document.addEventListener('click', handleClickOutside);
		return () => document.removeEventListener('click', handleClickOutside);
	});

	let filterDropdownEl: HTMLElement;
	let sorterDropdownEl: HTMLElement;

	function handleClickOutside(event: MouseEvent) {
		const target = event.target as HTMLElement;

		if (!filterDropdownEl.contains(target)) {
				filterSelectorEnabled = false;
		}
        if (!sorterDropdownEl.contains(target)) {
                sorterSelectorEnabled = false;
        }

		if (target.closest('button')) {
			return; // Clicked button inside dropdown, do nothing
		}
	}

    let priorityAnimDelay = $derived(150 + 50 * (tags.length + 2));
</script>

<div class="filter-container">
    <div class="right-container-child">
        {#each tags as tag, i}
            <div in:fly|global={{ y: 15, duration: 1000, delay: 150 + 50 * (i + 1), easing: quartOut}}>
                <BadgeButton 
                    onClick={() => toggleFilterTag(tag)}
                    style={filter.tags.some(selected => selected.id === tag.id) ? `
                        border: 1px solid ${flavorMap[tag.color].bgcolor};
                        background-color: color-mix(in srgb, var(--primary-dark), transparent 90%);
                    ` : ""}
                >
                    <CircleSmall size={14} strokeWidth={1.1} color={flavorMap[tag.color].bgcolor} fill={flavorMap[tag.color].bgcolor} />
                    {tag.name}
                </BadgeButton>
            </div>
        {/each}
        

        <!-- DO ALL THE PRIORITIES HERE -->
        <div class="priority-button-group" in:fly={{ y:15, duration: 1000, delay: priorityAnimDelay, easing: quartOut}}>
            <BadgeButton
                onClick={() => toggleFilterPriority("high")}
                style={`
                    border-radius: 25px 0px 0px 25px;
                    ${filter.priorities.includes("high") ? `
                        background-color: color-mix(in srgb, #D64540, transparent 80%);
                    ` : ""}
                `}
            >
                <CircleSmall size={14} strokeWidth={1.1} color="#D64540" fill="#D64540" />
                High
            </BadgeButton>
            <BadgeButton
                style={`
                    border-radius: 0px; border-style: solid transparent; border-width: 1px;
                    ${filter.priorities.includes("medium") ? `
                        border-style: solid;
                        background-color: color-mix(in srgb, 
                        orange, transparent 80%);
                    ` : ""}
                `}
                onClick={() => toggleFilterPriority("medium")}
            >
                <CircleSmall size={14} strokeWidth={1.1} color="orange" fill="orange" />
                Med
            </BadgeButton>
            <BadgeButton
                style={`
                    border-radius: 0px 25px 25px 0px;
                    ${filter.priorities.includes("low") ? `
                        background-color: color-mix(in srgb, 
                        #86e28c, transparent 80%);
                    ` : ""}
                `}
                onClick={() => toggleFilterPriority("low")}
            >
                <CircleSmall size={14} strokeWidth={1.1} color={flavorMap['green'].bgcolor} fill={flavorMap['green'].bgcolor} />
                Low
            </BadgeButton>
        </div>
        {#if filter.tags.length > 0 || filter.priorities.length > 0 || filter.date}
            <div
                in:fly={{duration: 1000, y:15, easing: quartOut}}
                out:fly={{duration:150, y:-15, easing: quartIn}}
            >
                <BadgeButton 
                    style="color: var(--faded-text)"
                    onClick={() => clearFilterTags()}
                >
                    Clear
                </BadgeButton>
            </div>
        {/if}
    </div>


    <!-- RIGHT FILTER (DETAILED FILTER) -->
    <div class="right-container-child">
        <div bind:this={filterDropdownEl}>
            <!-- TODO MORE ROBUST CHECKS FOR IF A FILTER IN THE DROPDOWN IS ENABLED -->
            
            <BadgeButton
                onClick={() => filterSelectorEnabled = !filterSelectorEnabled}
                style={`${(filter.date) ? `
                        background-color: color-mix(in srgb, var(--primary-dark), transparent 90%);
                        border: 1px solid var(--primary-dark);
                        ` : ""}`
                    }
            >
                <ListFilter size={14}/>
                Filters
                <div class='filter-counter' class:active={filter.date}>
                    <Pill text={filter.date ? 1 : 1}/>
                </div>
            </BadgeButton>
            {#if filterSelectorEnabled}
            <FilterSelector 
                    dateFilter={filter.date}
                    onchange={(newDateFilter) => filterByDate(newDateFilter)}
                />
            {/if}
        </div>
        <div bind:this={sorterDropdownEl}>
            <BadgeButton
                onClick={() => sorterSelectorEnabled = !sorterSelectorEnabled}
                style={`${(filter.date) ? `
                        background-color: color-mix(in srgb, var(--primary-dark), transparent 90%);
                        border: 1px solid var(--primary-dark);
                    ` : ""}`
                    }
            >
                <ArrowDownAZ size={14} />
            </BadgeButton>
            {#if sorterSelectorEnabled}
                <SorterSelector 
                    sorter={sorter}
                />
            {/if}
        </div>
    </div>
</div>


<style>
    .right-container-child {
        display: flex;
        flex-direction: row;
        margin: 1rem 0rem;
        gap: 0.5rem;
    }

    .filter-container {
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .priority-button-group {
        display: flex;
        border-radius: 25px;
        overflow: hidden;
        margin-left: 1rem;
    }

    .filter-counter {
        max-width: 2rem;
        opacity: 1;
        transform: translateY(0);

        transition:
            max-width 150ms ease-in-out,
            opacity 150ms ease-in-out 75ms,
            transform 150ms ease-in-out 75ms;
    }

    .filter-counter:not(.active) {
        max-width: 0;
        opacity: 0;
        transform: translateY(8px);

        transition:
            opacity 150ms ease-in,
            transform 150ms ease-in,
            max-width 150ms ease-in-out 50ms;
    }
</style>