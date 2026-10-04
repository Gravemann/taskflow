export type TaskStatus = 'todo' | 'in-progress' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high'

export interface Task {
    id: number
    title: string
    status: TaskStatus
    priority: TaskPriority
}

export interface TaskStats {
    total: number
    todo: number
    inProgress: number
    done: number
}
