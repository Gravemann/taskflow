import { useQuery } from '@tanstack/vue-query'
import type { Task } from './task'
import api from '@/api/client'
import { computed, type Ref } from 'vue'

export function useTasksCore(listIds: Ref<number[]>) {

    const { data, error, isPending: isLoading, isError } = useQuery<Task[]>({
        queryKey: ['tasks'],
        queryFn: async () => {
            const response = await api.get<Task[]>('/tasks')
            return response.data
        }
    })

    const allTasks = computed(() => data.value ?? [])

    const tasks = computed(() => allTasks.value.filter((task) => listIds.value.includes(task.listId)))

    return { tasks, error, isLoading, isError }
}
