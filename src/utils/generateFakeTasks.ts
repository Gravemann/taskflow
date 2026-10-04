import type { Task, TaskPriority, TaskStatus } from '@/entities/task/model/task'

const STATUSES: TaskStatus[] = ['todo', 'in-progress', 'done']
const PRIORITIES: TaskPriority[] = ['low', 'medium', 'high']

function randomFrom<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)]
}

export function generateFakeTasks(count: number): Task[] {
    return Array.from({ length: count }, (_, i) => ({
        id: i + 1,
        title: `Test task #${i + 1}`,
        status: randomFrom(STATUSES),
        priority: randomFrom(PRIORITIES),
    }))
}
