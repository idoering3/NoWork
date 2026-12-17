import { SortingMethod, type TaskSort } from "$lib/types/sort";



export let sorter = $state<TaskSort>({
    ascending: true,
    method: SortingMethod.DueDate
});