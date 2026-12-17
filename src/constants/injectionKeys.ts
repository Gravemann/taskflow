import type { List } from '@/entities/list'
import type { Tag, TagColor } from '@/entities/tag'
import type { Task, TaskPriority } from '@/entities/task'
import { inject, type ComputedRef, type DeepReadonly, type InjectionKey, type Ref } from 'vue'

export interface TasksContext {
    readonly tasks: DeepReadonly<Ref<Task[]>>
    readonly lists: DeepReadonly<Ref<List[]>>
    readonly isLoading: DeepReadonly<Ref<boolean>>
    readonly isConnected: DeepReadonly<Ref<boolean>>
    taskStats: ComputedRef<{ total: number }>
    addList: (title: string) => void
    updateList: (id: number, title: string) => void
    deleteList: (id: number) => void
    isCreatingList: Readonly<Ref<boolean>>
    isDeletingList: Readonly<Ref<boolean>>
    isUpdatingList: Readonly<Ref<boolean>>
    deletingListId: Readonly<Ref<number | null>>
    addTask: (title: string, priority: TaskPriority, listId: number, tagIds?: number[]) => void
    updateTask: (id: number, title: string, priority: TaskPriority, tagIds?: number[]) => void
    deleteTasksByListId: (listId: number) => void
    reorderTask: (id: number, listId: number, order: number) => void
    moveToDone: (taskId: number) => void
    onDelete: (taskId: number) => void
    readonly tags: DeepReadonly<Ref<Tag[]>>
    addTag: (name: string, color: TagColor) => void
    updateTag: (id: number, name: string, color: TagColor) => void
    deleteTag: (id:number) => void
}

export const TasksKey: InjectionKey<TasksContext> = Symbol('tasksKey')

export function useTasksContext(): TasksContext {
    const context = inject(TasksKey)
    if (!context) throw new Error('useTasksContext must be used within BoardView.vue component')
    return context
}

