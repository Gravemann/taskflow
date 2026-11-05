export type TaskPriority = 'low' | 'medium' | 'high'

export interface Task {
    id: number
    listId: number
    title: string
    priority: TaskPriority
    order: number
}

