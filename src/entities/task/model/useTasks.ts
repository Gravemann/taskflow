import { ref, computed, watch } from 'vue'
import { useApi } from '@/composables/useApi'
import type { Task } from '@/entities/task/model/task'

export function useTasks() {
    const { data, error, isLoading, execute } = useApi<Task[]>('/tasks')

    const tasks = ref<Task[]>([])

    watch(
        tasks,
        () => {
            console.log('Tasks updated:', tasks.value.length)
        },
        {
            deep: true,
        }
    )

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

    function addTask(title: string) {
        if (!title) return
        tasks.value.push({
            id: Date.now(),
            title,
            status: 'todo',
            priority: 'medium',
        })
    }

    function toggleStatus(taskId: number) {
        const task = tasks.value.find((t) => t.id === taskId)
        if (task) {
            task.status = task.status === 'done' ? 'todo' : 'done'
        }
    }

    function onDelete(taskId: number) {
        tasks.value = tasks.value.filter((t) => t.id !== taskId)
    }

    async function fetchTasks() {
        await execute()
    }

    watch(
        data,
        () => {
            if (Array.isArray(data.value)) {
                tasks.value = data.value
            }
        },
        {
            deep: true,
        }
    )

    return {
        tasks,
        error,
        isLoading,
        taskStats,
        sortedTasks,
        allTasksDone,
        addTask,
        toggleStatus,
        onDelete,
        fetchTasks,
    }
}
