import { computed, type Ref } from 'vue'
import type { Task } from './task'

export function useTasksUI(tasks: Ref<Task[]>) {
    const taskStats = computed(() => {
        return tasks.value.reduce(
            (acc, task) => {
                acc.total++

                if (task.status === 'done') {
                    acc.done++
                } else if (task.status === 'in-progress') {
                    acc.inProgress++
                } else if (task.status === 'todo') {
                    acc.todo++
                }
                return acc
            },
            { total: 0, done: 0, inProgress: 0, todo: 0 }
        )
    })

    const sortedTasks = computed(() => {
        return [...tasks.value].sort((a, b) => {
            const aDone = a.status === 'done' ? 1 : 0
            const bDone = b.status === 'done' ? 1 : 0
            return aDone - bDone
        })
    })

    const allTasksDone = computed({
        get() {
            return tasks.value.every((t) => t.status === 'done')
        },
        set(value: boolean) {
            tasks.value.forEach((t) => {
                t.status = value ? 'done' : 'todo'
            })
        },
    })

    return { taskStats, sortedTasks, allTasksDone }
}
