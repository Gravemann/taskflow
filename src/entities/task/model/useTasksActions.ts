import { computed, type Ref } from 'vue'
import type { Task, TaskPriority } from './task'
import { useMutation, useQueryClient } from '@tanstack/vue-query'
import api from '@/api/client'
import type { List } from '@/entities/list'
import type { UiTask } from '@/types/UiTask'


export function useTasksActions(tasks: Ref<Task[]>, lists: Ref<List[]>, isConnected: Ref<boolean>) {
    const queryClient = useQueryClient()

    const doneListIds = computed(() => lists.value.filter((l) => l.isDoneColumn).map((l) => l.id))

    const addTaskMutation = useMutation({
        mutationFn: (variables: { title: string; priority: TaskPriority, listId: number; order: number, tagIds?: number[] }) => 
            api.post<Task>('/tasks', {
                title: variables.title,
                listId: variables.listId,
                priority: variables.priority,
                order: variables.order,
                tagIds: variables.tagIds ?? []
            }).then((res) => res.data),
        onMutate: async (variables: { title: string; priority: TaskPriority; listId: number; order: number, tagIds?: number[] }) => {
            await queryClient.cancelQueries({ queryKey: ['tasks'] })

            const previousTasks = queryClient.getQueryData<Task[]>(['tasks'])
            const tempId = Date.now()

            queryClient.setQueryData<Task[]>(['tasks'], (oldList) => {
                if (!oldList) return []
                const newTask: UiTask = {
                    id: tempId,
                    title: variables.title,
                    listId: variables.listId,
                    priority: variables.priority,
                    order: variables.order,
                    tagIds: variables.tagIds ?? [],
                    uiKey: tempId
                }
                return [...oldList, newTask]
            })

            return { previousTasks, tempId }
        },
        onSuccess: (serverTask, _variables, context) => {
            queryClient.setQueryData<Task[]>(['tasks'], (oldList) => {
                if (!oldList) return []
                return oldList.map((t) => 
                    t.id === context.tempId ? { ...serverTask, uiKey: (t as UiTask).uiKey ?? serverTask.id } : t)
            })
        },
        onError: (_error, _variables, context) => {
            queryClient.setQueryData(['tasks'], context?.previousTasks)
        },
        onSettled: () => {
            if (isConnected.value === false) queryClient.invalidateQueries({ queryKey: ['tasks'] })
        }
    })

    function addTask(title: string, priority: TaskPriority, listId: number, tagIds?: number[]) {
        if (!title) return
        const listTasks = tasks.value.filter((t) => t.listId === listId)
        const maxOrder = listTasks.length > 0 ? Math.max(...listTasks.map((t) => t.order)) : -1
        const order = maxOrder + 1
        addTaskMutation.mutate({ title, priority, listId, order, tagIds })
    }

    const updateTaskMutation = useMutation({
        mutationFn: (variables: { id:number; title?: string; priority?: TaskPriority, tagIds?: number[] }) => {
            const { id, ...fields } = variables
            return api.patch<Task>(`/tasks/${id}`, fields).then((res) => res.data)
        },
        onMutate: async (variables: { id: number, title?: string; priority?: TaskPriority, tagIds?: number[] }) => {
            await queryClient.cancelQueries({ queryKey: ['tasks'] })

            const previousTasks = queryClient.getQueryData<Task[]>(['tasks'])

            queryClient.setQueryData<Task[]>(['tasks'], (oldList) => {
                if (!oldList) return []
                return oldList.map((t) => 
                    t.id === variables.id 
                        ? {
                            ...t, 
                            title: variables.title ?? t.title, 
                            priority: variables.priority ?? t.priority, 
                            tagIds: variables.tagIds ?? t.tagIds
                        } 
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
    
    function updateTask(id: number, title: string, priority: TaskPriority, tagIds?: number[]) {
        updateTaskMutation.mutate({ id, title, priority, tagIds })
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

    const deleteTasksbyListIdMutation = useMutation({
        mutationFn: (listId: number) => {
            const listTasks = tasks.value.filter((t) => t.listId === listId)
            return Promise.all(listTasks.map((t) => api.delete<Task>(`/tasks/${t.id}`)))
        },
        onMutate: async (listId: number) => {
            await queryClient.cancelQueries({ queryKey: ['tasks'] })

            const previousTasks = queryClient.getQueryData<Task[]>(['tasks'])

            queryClient.setQueryData<Task[]>(['tasks'], (oldList) => {
                if (!oldList) return
                return oldList.filter((t) => t.listId !== listId)
            })

            return { previousTasks }
        },
        onError: (__error, __variables, context) => {
            queryClient.setQueryData(['tasks'], context?.previousTasks)
        },
        onSettled: () => {
            if (isConnected.value === false) queryClient.invalidateQueries({ queryKey: ['tasks'] })
        }
    })

    function deleteTasksByListId(listId: number) {
        return deleteTasksbyListIdMutation.mutateAsync(listId)
    }

    const reorderMutation = useMutation({
        mutationFn: (variables: { id: number, listId: number, order: number }) =>
            api.patch<Task>(`/tasks/${variables.id}`, {
                listId: variables.listId,
                order: variables.order
            }).then((res) => res.data),
        onMutate: async (variables: { id: number, listId: number, order: number }) => {
            await queryClient.cancelQueries({ queryKey: ['tasks'] })

            const previousTasks = queryClient.getQueryData<Task[]>(['tasks'])

            queryClient.setQueryData<Task[]>(['tasks'], (oldList) => {
                if (!oldList) return []
                return oldList.map((t) => 
                    t.id === variables.id ? { ...t, listId: variables.listId, order: variables.order } : t
                )
            })

            return { previousTasks }
        },
        onError: (_error, _varaibles, context) => {
            queryClient.setQueryData(['tasks'], context?.previousTasks)
        },
        onSettled: () => {
            if (isConnected.value === false) queryClient.invalidateQueries({ queryKey: ['tasks'] })
        }
    })

    function reorderTask(id: number, listId: number, order: number) {
        reorderMutation.mutate({ id, listId, order })
    }

    return { addTask, updateTask, moveToDone, onDelete, deleteTasksByListId, reorderTask }
}
