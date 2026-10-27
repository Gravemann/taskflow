import { type Ref } from 'vue'
import type { Task } from './task'
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import api from '@/api/client'

export function useTasksActions(tasks: Ref<Task[]>, isConnected: Ref<boolean>) {
    const queryClient = useQueryClient()

    const addTaskMutation = useMutation({
        mutationFn: (title: string) =>
            api.post<Task>('/tasks', {
                title,
                status: 'todo',
                priority: 'medium'
            }),
        onMutate: async (title: string) => {
            await queryClient.cancelQueries({ queryKey: ['tasks'] })

            const previousTasks = queryClient.getQueryData<Task[]>(['tasks'])

            queryClient.setQueryData<Task[]>(['tasks'], (oldList) => {
                if (!oldList) return []
                const newTask: Task = {
                    id: Date.now(),
                    title,
                    status: 'todo',
                    priority: 'medium'
                }
                return [...oldList, newTask]
            })

            return { previousTasks }
        },
        onError: (_error, _variables, context) => {
            queryClient.setQueryData(['tasks'], context?.previousTasks)
        },
        onSettled: () => {
            if (isConnected.value === false) queryClient.invalidateQueries({ queryKey: ['tasks'] })
        }
    })

    function addTask(title: string) {
        if (!title) return
        addTaskMutation.mutate(title)
    }

    const toggleStatusMutation = useMutation({
        mutationFn: (task: Task) => 
            api.patch<Task>(`/tasks/${task.id}`, {
                status: task.status === 'done' ? 'todo' : 'done',
            }),
        onMutate: async (task: Task) => {
            await queryClient.cancelQueries({ queryKey: ['tasks'] })

            const previousTasks = queryClient.getQueryData<Task[]>(['tasks'])

            queryClient.setQueryData<Task[]>(['tasks'], (oldList) => {
                if (!oldList) return []

                return oldList.map((t) => 
                    t.id === task.id
                        ? { ...t, status: t.status === 'done' ? 'todo' : 'done' }
                        : t
                )
            })

            return { previousTasks }
        },
        onError: (_error, _variables, context) => {
            queryClient.setQueryData(['tasks'], context?.previousTasks)
        }, 
        onSettled: () => {
            if (isConnected.value === false) queryClient.invalidateQueries({ queryKey: ['tasks'] })
        }
    })

    function toggleStatus(taskId: number) {
        const task = tasks.value.find((t) => t.id === taskId)
            if (task) {
                toggleStatusMutation.mutate(task)
            }
    }

    const onDeleteMutation = useMutation({
        mutationFn: (taskId: number) =>
            api.delete<Task>(`/tasks/${taskId}`),
        onMutate: async (taskId: number) => {
            await queryClient.cancelQueries({ queryKey: ['tasks'] })

            const previousTasks = queryClient.getQueryData<Task[]>(['tasks'])

            queryClient.setQueryData<Task[]>(['tasks'], (oldList) => {
                if (!oldList) return []
                
                return oldList.filter((t) => t.id !== taskId)
            })            
            return { previousTasks }
        },
        onError: (_error, _variables, context) => {
            queryClient.setQueryData(['tasks'], context?.previousTasks)
        },
        onSettled: () => {
            if (isConnected.value === false) queryClient.invalidateQueries({ queryKey: ['tasks'] })
        }
    })

    function onDelete(taskId: number) {
        if (!taskId) return
        onDeleteMutation.mutate(taskId)
    }

    return { addTask, toggleStatus, onDelete }
}
