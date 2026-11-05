import { computed, type Ref } from 'vue'
import type { Task } from './task'
import type { List } from '@/entities/list'

export function useTasksUI(tasks: Ref<Task[]>, lists: Ref<List[]>) {
    const doneListIds = computed(() => lists.value.filter((l) => l.isDoneColumn).map((l) => l.id))

    const taskStats = computed(() => {

        return tasks.value.reduce(
            (acc, task) => {
                acc.total++

                if (doneListIds.value.includes(task.listId)) acc.done++
                return acc
            },
            { total: 0, done: 0}
        )
    })

    const sortedTasks = computed(() => {
        return [...tasks.value].sort((a, b) => {
            const aDone = doneListIds.value.includes(a.listId) ? 1 : 0
            const bDone = doneListIds.value.includes(b.listId) ? 1 : 0
            return aDone - bDone
        })
    })

    const allTasksDone = computed(() => {
        return tasks.value.length > 0 && tasks.value.every((t) => doneListIds.value.includes(t.listId))
    })

    return { taskStats, sortedTasks, allTasksDone }
}
