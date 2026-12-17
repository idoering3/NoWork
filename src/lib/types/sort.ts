import { TaskPriorityByWeight, type Task } from "$lib/tasks/task";

export type TaskSort = {
    ascending: boolean,
    method: SortingMethod
}

// enum sort of thing with the sorting method here
export const SortingMethod = {
  DueDate: "dueDate",
  Priority: "priority",
  Alphabetical: "alphabetical",
  DateCreated: "dateCreated",
} as const;

export type SortingMethod = (typeof SortingMethod)[keyof typeof SortingMethod];

// sorting labels mapping for ya know the labels
export const sortingLabels: Record<SortingMethod, string> = {
    dueDate: "Due date",
    priority: "Priority",
    alphabetical: "Alphabetical",
    dateCreated: "Date created",
};

export const sortingDefaultAscending: Record<SortingMethod, boolean> = {
    dueDate: true,
    priority: false,
    alphabetical: true,
    dateCreated: false,
}

// sorting functions mapping
// the comparator is intended to compare two tasks, and then from there depending on ascending or descending we order them...
// returning a negative -> a before b
//             positive -> b before a
//             zero -> equal
type Comparator = (a: Task, b: Task, ascending: boolean) => number;

export const sortingFunctions: Record<SortingMethod, Comparator> = {
    [SortingMethod.DueDate]: (a, b, ascending) => {
        // compare the due dates by subtracting numerical version of dates
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        const dateA = (new Date(a.dueDate)).getTime();
        const dateB = (new Date(b.dueDate)).getTime();
        const diff = dateA - dateB;
        const direction = ascending ? 1 : -1;
        return diff * direction;
    },
    [SortingMethod.Priority]: (a, b, ascending) => {
        // Compare priorities
        // have to check if there's a priority otherwise set weight to 0 
        // for the null case

        // in case we want things without a priority to not be sorted, can uncomment
        // + remove the - assignment in weightA and weightB 

        // if (!a.priority && !b.priority) return 0;
        // if (!a.priority) return 1;
        // if (!b.priority) return -1;
        const weightA = a.priority ? TaskPriorityByWeight[a.priority] : 0;
        const weightB = b.priority ? TaskPriorityByWeight[b.priority] : 0;
        const diff = weightA - weightB;
        const direction = ascending ? 1 : -1;
        return diff * direction;
    },
    [SortingMethod.Alphabetical]: (a, b, ascending) => {
        const comparison = a.name.localeCompare(b.name, undefined, {
            sensitivity: "base",
            numeric: true
        });
        const direction = ascending ? 1 : -1;
        return comparison * direction;
    },
    [SortingMethod.DateCreated]: (a, b, ascending) => {
        if (!a.createdAt && !b.createdAt) return 0;
        if (!a.createdAt) return 1;
        if (!b.createdAt) return -1;
        const dateA = (new Date(a.createdAt)).getTime();
        const dateB = (new Date(b.createdAt)).getTime();
        const diff = dateA - dateB;
        const direction = ascending ? 1 : -1;
        return diff * direction;
    },
};