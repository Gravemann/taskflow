import type { List } from '@/entities/list'
import type { Task } from '@/entities/task'
import { inject, type ComputedRef, type DeepReadonly, type InjectionKey, type Ref } from 'vue'

export interface TasksContext {
    readonly tasks: DeepReadonly<Ref<Task[]>>
    readonly lists: DeepReadonly<Ref<List[]>>
    readonly isLoading: DeepReadonly<Ref<boolean>>
    readonly isConnected: DeepReadonly<Ref<boolean>>
    taskStats: ComputedRef<{ total: number }>
    allTasksDone: ComputedRef<boolean>
    addTask: (title: string, listId: number) => void
    moveToDone: (taskId: number) => void
    onDelete: (taskId: number) => void
}

export const TasksKey: InjectionKey<TasksContext> = Symbol('tasksKey')

export function useTasksContext(): TasksContext {
    const context = inject(TasksKey)
    if (!context) throw new Error('useTasksContext must be used within BoardView.vue component')
    return context
}

