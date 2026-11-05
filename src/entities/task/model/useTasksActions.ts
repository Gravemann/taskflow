import { computed, type Ref } from 'vue'
import type { Task } from './task'
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import api from '@/api/client'
import type { List } from '@/entities/list'

export function useTasksActions(tasks: Ref<Task[]>, lists: Ref<List[]>, isConnected: Ref<boolean>) {
    const queryClient = useQueryClient()

    const doneListIds = computed(() => lists.value.filter((l) => l.isDoneColumn).map((l) => l.id))

    const addTaskMutation = useMutation({
        mutationFn: (variables: { title: string, listId: number }) =>
            api.post<Task>('/tasks', {
                title: variables.title,
                listId: variables.listId,
                priority: 'medium',
                order: tasks.value.filter((t) => t.listId === variables.listId).length
            }),
        onMutate: async (variables: { title: string; listId: number }) => {
            await queryClient.cancelQueries({ queryKey: ['tasks'] })

            const previousTasks = queryClient.getQueryData<Task[]>(['tasks'])

            queryClient.setQueryData<Task[]>(['tasks'], (oldList) => {
                if (!oldList) return []
                const newTask: Task = {
                    id: Date.now(),
                    title: variables.title,
                    listId: variables.listId,
                    priority: 'medium',
                    order: oldList.filter((t) => t.listId === variables.listId).length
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

    function addTask(title: string, listId: number) {
        if (!title) return
        addTaskMutation.mutate({ title, listId })
    }

    const moveToDoneMutation = useMutation({
        mutationFn: (variables: { taskId: number, targetListId: number }) => 
            api.patch<Task>(`/tasks/${variables.taskId}`, {
                listId: variables.targetListId
            }),
        onMutate: async (variables: { taskId: number, targetListId: number }) => {
            await queryClient.cancelQueries({ queryKey: ['tasks'] })

            const previousTasks = queryClient.getQueryData<Task[]>(['tasks'])

            queryClient.setQueryData<Task[]>(['tasks'], (oldList) => {
                if (!oldList) return []

                return oldList.map((t) => 
                    t.id === variables.taskId
                        ? { ...t, listId: variables.targetListId }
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

    function moveToDone(taskId: number) {
        const task = tasks.value.find((t) => t.id === taskId)
        const targetListId = doneListIds.value[0]
            if (!task || targetListId === undefined) return
            if (doneListIds.value.includes(task.listId)) return
            moveToDoneMutation.mutate({ taskId, targetListId })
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

    return { addTask, moveToDone, onDelete }
}
