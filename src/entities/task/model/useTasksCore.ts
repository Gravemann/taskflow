import { useQuery } from '@tanstack/vue-query'
import type { Task } from './task'
import api from '@/api/client'
import { computed } from 'vue'

export function useTasksCore() {
    const { data, error, isPending: isLoading, isError } = useQuery<Task[]>({
        queryKey: ['tasks'],
        queryFn: async () => {
            const response = await api.get<Task[]>('/tasks')
            return response.data
        }
    })

    const tasks = computed(() => data.value ?? [])

    return { tasks, error, isLoading, isError }
}
