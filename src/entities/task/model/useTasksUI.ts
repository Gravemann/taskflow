import { computed, type Ref } from 'vue'
import type { Task } from './task'

export function useTasksUI(tasks: Ref<Task[]>) {
    const taskStats = computed(() => ({ total: tasks.value.length }))

    const sortedTasks = computed(() => {
        return [...tasks.value].sort((a, b) => a.order - b.order)
    })

    return { taskStats, sortedTasks }
}
