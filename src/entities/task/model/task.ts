export const TASK_PRIORITIES = ['low', 'medium', 'high'] as const
export type TaskPriority = typeof TASK_PRIORITIES[number]

export interface Task {
    id: number
    listId: number
    title: string
    priority: TaskPriority
    order: number
    tagIds: readonly number[]
}

