import type { Task } from '@/entities/task'
import { inject, type ComputedRef, type DeepReadonly, type InjectionKey, type Ref } from 'vue'

export interface TasksContext {
    readonly tasks: DeepReadonly<Ref<Task[]>>
    readonly isLoading: DeepReadonly<Ref<boolean>>
    readonly isConnected: DeepReadonly<Ref<boolean>>
    taskStats: ComputedRef<{ total: number; done: number; inProgress: number; todo: number }>
    sortedTasks: ComputedRef<Task[]>
    allTasksDone: Ref<boolean>
    addTask: (title: string) => void
    toggleStatus: (taskId: number) => void
    onDelete: (taskId: number) => void
}

export const TasksKey: InjectionKey<TasksContext> = Symbol('tasksKey')

export function useTasksContext(): TasksContext {
    const context = inject(TasksKey)
    if (!context) throw new Error('useTasksContext must be used within App.vue component')
    return context
}

