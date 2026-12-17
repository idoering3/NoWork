import { sortingDefaultAscending, SortingMethod, type TaskSort } from "$lib/types/sort";
import { load } from "@tauri-apps/plugin-store";



export let sorter = $state<TaskSort>({
    ascending: true,
    method: SortingMethod.DueDate
});

export async function saveSorter() {
    const store = await load(".settings.json");
    await store.set("taskSort", $state.snapshot(sorter));
    await store.save();
}

export async function loadSorter() {
    const store = await load(".settings.json");
    const savedSort = await store.get<TaskSort>("taskSort");

    if (savedSort) {
        Object.assign(sorter, savedSort);
    }
}

export async function changeSortingMethod(method: SortingMethod) {
    if (sorter.method !== method) {
        sorter.method = method;
        sorter.ascending = sortingDefaultAscending[method];
        await saveSorter();
    }
}

export async function changeSortingDirection(direction: boolean) {
    sorter.ascending = direction;
    await saveSorter();
}